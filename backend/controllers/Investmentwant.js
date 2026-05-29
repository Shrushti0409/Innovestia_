import Investment from "../models/Investment.js";
import { sendEmail } from "../utils/email.js";

export const InvestWant = async (req, res) => {
  try {
    const { investorName, email, message, startupId } = req.body;
    const newInvestment = new Investment({
      investorName,
      email,
      message,
      startupId,
    });
    await newInvestment.save();

    // Send confirmation email to the investor
    await sendEmail({
      to: email,
      subject: 'Investment Request - Innovestia',
      html: `
        <h3>Investment Request</h3>
        <p>Hello <strong>${investorName}</strong>,</p>
        <p>I am Excited to connect and support your Innovative journey ahead!</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
        <br>
        <p>Thank you for using Innovestia.</p>
      `
    });

    res.status(201).json({ message: 'Investment request submitted successfully!' });
  } catch (err) {
    console.error('Error in InvestWant:', err);
    res.status(500).json({ error: 'Failed to submit investment request.' });
  }
};

export const updateInvestmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    const investment = await Investment.findById(id);
    if (!investment) {
      return res.status(404).json({ message: 'Investment request not found' });
    }

    investment.status = status;
    await investment.save();

    res.json(investment);
  } catch (err) {
    console.error('Error in updateInvestmentStatus:', err);
    res.status(500).json({ error: 'Server Error' });
  }
};

export const GetSentInvestments = async (req, res) => {
  try {
    const { email } = req.query; // Or get from req.user if authenticated
    const investments = await Investment.find({ email }).sort({ date: -1 });
    res.status(200).json(investments);
  } catch (err) {
    console.error('Error in GetSentInvestments:', err);
    res.status(500).json({ error: 'Failed to fetch sent investment requests.' });
  }
};

export const GetInvest = async (req, res) => {
  try {
    const investments = await Investment.find({ startupId: req.params.startupId }).sort({ date: -1 });
    res.status(200).json(investments);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch investment requests.' });
  }
};