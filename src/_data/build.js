// Cache-busting token for CSS/JS, so returning visitors get the new styles right after a deploy.
module.exports = { v: Date.now().toString(36) };
