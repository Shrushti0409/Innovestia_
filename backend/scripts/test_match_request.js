// Simple test script to: signup investor, signup entrepreneur, create startup, send match request, fetch notifications
import fetch from 'node-fetch';

const base = 'http://localhost:3001/api';

async function post(path, body, token) {
  const res = await fetch(`${base}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token ? { 'x-auth-token': token } : {}) },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

async function get(path, token) {
  const res = await fetch(`${base}${path}`, {
    headers: { ...(token ? { 'x-auth-token': token } : {}) },
  });
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

async function run() {
  try {
    // small delay to ensure server is fully ready
    await new Promise(r => setTimeout(r, 1000));
    console.log('1) Creating investor account...');
    const invEmail = `investor${Date.now()}@example.com`;
    const investor = await post('/auth/signup', { name: 'Test Investor', email: invEmail, password: 'password123', role: 'investor', contactNumber: '9998887776' });
    console.log('investor response:', investor.status, investor.data);
    const invToken = investor.data?.token;

    console.log('2) Creating entrepreneur account...');
    const entEmail = `entrepreneur${Date.now()}@example.com`;
    const entrepreneur = await post('/auth/signup', { name: 'Test Entrepreneur', email: entEmail, password: 'password123', role: 'entrepreneur', contactNumber: '9998887777' });
    console.log('entrepreneur response:', entrepreneur.status, entrepreneur.data);
    const entToken = entrepreneur.data?.token;

    if (!entToken || !invToken) {
      console.error('Tokens missing, aborting.');
      return;
    }

    console.log('3) Creating startup (as entrepreneur)...');
    const startupRes = await post('/startups', { name: 'Test Startup', description: 'Demo', industry: 'Fintech', fundingNeeds: 50000, pitchDeck: 'http://example.com/pitch.pdf' }, entToken);
    console.log('startup response:', startupRes.status, startupRes.data);
    const startupId = startupRes.data?._id;

    if (!startupId) {
      console.error('Startup not created, aborting.');
      return;
    }

    console.log('4) Investor sends match request to startup...');
    const mr = await post('/matches/requests', { startupId }, invToken);
    console.log('match request response:', mr.status, mr.data);

    console.log('5) Fetch entrepreneur notifications...');
    const notes = await get('/notifications', entToken);
    console.log('notifications:', notes.status, notes.data);

  } catch (err) {
    console.error('Test script error:', err);
  }
}

run();
