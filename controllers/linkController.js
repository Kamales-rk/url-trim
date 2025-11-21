const Link = require('../models/Link');
const { generateCode, isValidUrl } = require('../utils/codeUtils');

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

async function createLink(req, res, next) {
  try {
    const { targetUrl, customCode } = req.body;
    if (!targetUrl) return res.status(400).json({ error: 'targetUrl is required' });
    if (!isValidUrl(targetUrl)) return res.status(400).json({ error: 'Invalid URL' });

    let code = customCode && customCode.trim() ? customCode.trim() : generateCode();

    let existing = await Link.findOne({ code });
    if (existing) {
      if (customCode) return res.status(409).json({ error: 'custom code already exists' });
      let tries = 0;
      while (existing && tries < 5) {
        code = generateCode();
        existing = await Link.findOne({ code });
        tries++;
      }
      if (existing) return res.status(500).json({ error: 'Could not generate unique code, try again' });
    }

    const link = new Link({ code, targetUrl });
    await link.save();

    res.status(201).json({
      message: 'Short link created',
      code,
      shortUrl: `${BASE_URL}/${code}`,
      targetUrl
    });
  } catch (err) {
    next(err);
  }
}

async function listLinks(req, res, next) {
  try {
    const { q, page = 1, limit = 50 } = req.query;
    const pageNum = Math.max(1, parseInt(page));
    const perPage = Math.max(1, Math.min(500, parseInt(limit)));

    const filter = {};
    if (q) {
      const re = new RegExp(q, 'i');
      filter.$or = [{ code: re }, { targetUrl: re }];
    }

    const total = await Link.countDocuments(filter);
    const data = await Link.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * perPage)
      .limit(perPage)
      .lean();

    res.json({
      total,
      page: pageNum,
      perPage,
      data
    });
  } catch (err) {
    next(err);
  }
}

async function deleteLink(req, res, next) {
  try {
    const { code } = req.params;
    if (!code) return res.status(400).json({ error: 'code is required' });

    const removed = await Link.findOneAndDelete({ code });
    if (!removed) return res.status(404).json({ error: 'Link not found' });

    res.json({ message: 'Link deleted', code });
  } catch (err) {
    next(err);
  }
}

async function getStatsByCode(req, res, next) {
  try {
    const { code } = req.params;
    const link = await Link.findOne({ code }).lean();
    if (!link) return res.status(404).json({ error: 'Link not found' });

    res.json({
      code: link.code,
      targetUrl: link.targetUrl,
      totalClicks: link.totalClicks,
      lastClicked: link.lastClicked,
      createdAt: link.createdAt
    });
  } catch (err) {
    next(err);
  }
}

async function redirectByCode(req, res, next) {
  try {
    const { code } = req.params;
    const link = await Link.findOneAndUpdate(
      { code },
      { $inc: { totalClicks: 1 }, $set: { lastClicked: new Date() } },
      { new: true }
    );
    if (!link) return res.status(404).json({ error: 'Short link not found' });

    return res.redirect(302, link.targetUrl);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createLink,
  listLinks,
  deleteLink,
  getStatsByCode,
  redirectByCode
};
