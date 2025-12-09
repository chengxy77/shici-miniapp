/**
 * JWT配置
 * 符合微信小程序开发规范
 */
module.exports = {
  secret: process.env.JWT_SECRET || 'your-32bit-super-secret-key-minimum-length', // 32位以上随机字符串
  expiresIn: process.env.JWT_EXPIRES_IN || '2h', // 访问Token过期时间
  issuer: process.env.JWT_ISSUER || 'shici-miniapp', // 签发者
  audience: process.env.JWT_AUDIENCE || 'shici-users', // 受众
  algorithm: 'HS256', // 签名算法

  // 刷新Token配置
  refreshToken: {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d', // 刷新Token过期时间
    secret: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET, // 刷新Token密钥
    length: 64 // 刷新Token长度
  },

  // Token黑名单配置
  blacklist: {
    prefix: 'blacklist:', // Redis黑名单键名前缀
    expiry: process.env.JWT_BLACKLIST_EXPIRY || '7d' // 黑名单过期时间
  }
};