const crypto = require('crypto');

function encrypt(text, secret) {
    const cipher = crypto.createCipher('aes-256-cbc', secret.slice(0, 32));
    return cipher.update(text, 'utf8', 'hex') + cipher.final('hex');
}

function decrypt(encrypted, secret) {
    const decipher = crypto.createDecipher('aes-256-cbc', secret.slice(0, 32));
    return decipher.update(encrypted, 'hex', 'utf8') + decipher.final('utf8');
}

module.exports = { encrypt, decrypt };