const { customAlphabet } = require('nanoid');

const CODE_LENGTH = parseInt(process.env.CODE_LENGTH || '6');

// Base62 alphabet
const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

// Create a nanoid generator
const nanoid = customAlphabet(alphabet, CODE_LENGTH);

function generateCode() {
  return nanoid();
}

function isValidUrl(str) {
  try {
    const url = new URL(str);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

module.exports = { generateCode, isValidUrl };
