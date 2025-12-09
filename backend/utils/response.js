/**
 * 统一响应工具
 * 符合微信小程序开发规范
 */

class ResponseUtil {
  /**
   * 成功响应
   * @param {object} data 响应数据
   * @param {string} message 响应消息
   * @param {object} meta 元数据
   * @returns {object} 统一格式的成功响应
   */
  static success(data = null, message = 'success', meta = {}) {
    const response = {
      code: 200,
      message,
      timestamp: Date.now()
    };

    if (data !== null) {
      response.data = data;
    }

    if (Object.keys(meta).length > 0) {
      response.meta = meta;
    }

    return response;
  }

  /**
   * 创建成功响应（201）
   * @param {object} data 创建的数据
   * @param {string} message 响应消息
   * @returns {object} 统一格式的创建成功响应
   */
  static created(data, message = '创建成功') {
    return {
      code: 201,
      message,
      data,
      timestamp: Date.now()
    };
  }

  /**
   * 分页响应
   * @param {array} data 数据列表
   * @param {object} pagination 分页信息
   * @param {string} message 响应消息
   * @returns {object} 统一格式的分页响应
   */
  static paginated(data, pagination, message = '获取成功') {
    return {
      code: 200,
      message,
      data,
      pagination: {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total: pagination.total || 0,
        totalPages: pagination.totalPages || 0,
        hasNext: pagination.hasNext || false,
        hasPrev: pagination.hasPrev || false
      },
      timestamp: Date.now()
    };
  }

  /**
   * 客户端错误响应
   * @param {number} code 错误代码
   * @param {string} message 错误消息
   * @param {object} data 错误详情
   * @returns {object} 统一格式的客户端错误响应
   */
  static clientError(code, message, data = null) {
    const response = {
      code,
      message,
      timestamp: Date.now()
    };

    if (data !== null) {
      response.data = data;
    }

    return response;
  }

  /**
   * 参数校验失败响应（400）
   * @param {string} message 错误消息
   * @param {object} errors 具体错误信息
   * @returns {object} 统一格式的参数校验失败响应
   */
  static validationError(message = '参数校验失败', errors = null) {
    const response = {
      code: 40001,
      message,
      timestamp: Date.now()
    };

    if (errors && errors.length > 0) {
      response.data = errors;
    }

    return response;
  }

  /**
   * 未授权响应（401）
   * @param {string} message 错误消息
   * @returns {object} 统一格式的未授权响应
   */
  static unauthorized(message = '未授权，请重新登录') {
    return {
      code: 40101,
      message,
      timestamp: Date.now()
    };
  }

  /**
   * 权限不足响应（403）
   * @param {string} message 错误消息
   * @returns {object} 统一格式的权限不足响应
   */
  static forbidden(message = '权限不足，无法访问该资源') {
    return {
      code: 40301,
      message,
      timestamp: Date.now()
    };
  }

  /**
   * 资源不存在响应（404）
   * @param {string} message 错误消息
   * @returns {object} 统一格式的资源不存在响应
   */
  static notFound(message = '请求的资源不存在') {
    return {
      code: 40401,
      message,
      timestamp: Date.now()
    };
  }

  /**
   * 请求方法不允许响应（405）
   * @param {string} message 错误消息
   * @returns {object} 统一格式的请求方法不允许响应
   */
  static methodNotAllowed(message = '请求方法不被允许') {
    return {
      code: 40501,
      message,
      timestamp: Date.now()
    };
  }

  /**
   * 请求体过大响应（413）
   * @param {string} message 错误消息
   * @returns {object} 统一格式的请求体过大响应
   */
  static payloadTooLarge(message = '请求体过大') {
    return {
      code: 41301,
      message,
      timestamp: Date.now()
    };
  }

  /**
   * 请求过于频繁响应（429）
   * @param {string} message 错误消息
   * @param {number} retryAfter 重试等待时间（秒）
   * @returns {object} 统一格式的请求过于频繁响应
   */
  static tooManyRequests(message = '请求过于频繁，请稍后再试', retryAfter = null) {
    const response = {
      code: 42901,
      message,
      timestamp: Date.now()
    };

    if (retryAfter) {
      response.data = { retryAfter };
    }

    return response;
  }

  /**
   * 服务器内部错误响应（500）
   * @param {string} message 错误消息
   * @param {object} data 错误详情
   * @returns {object} 统一格式的服务器内部错误响应
   */
  static internalServerError(message = '服务器内部错误', data = null) {
    const response = {
      code: 50001,
      message,
      timestamp: Date.now()
    };

    if (data !== null) {
      response.data = data;
    }

    return response;
  }

  /**
   * 服务不可用响应（503）
   * @param {string} message 错误消息
   * @returns {object} 统一格式的服务不可用响应
   */
  static serviceUnavailable(message = '服务暂时不可用，请稍后再试') {
    return {
      code: 50301,
      message,
      timestamp: Date.now()
    };
  }

  /**
   * 根据HTTP状态码生成响应
   * @param {number} statusCode HTTP状态码
   * @param {string} message 自定义消息
   * @param {object} data 响应数据
   * @returns {object} 统一格式的响应
   */
  static fromStatus(statusCode, message = null, data = null) {
    const statusMessages = {
      400: '请求参数错误',
      401: '未授权',
      403: '权限不足',
      404: '资源不存在',
      405: '请求方法不允许',
      413: '请求体过大',
      429: '请求过于频繁',
      500: '服务器内部错误',
      502: '网关错误',
      503: '服务不可用',
      504: '网关超时'
    };

    const defaultMessage = statusMessages[statusCode] || '请求失败';

    if (statusCode >= 400 && statusCode < 500) {
      return this.clientError(statusCode * 100 + 1, message || defaultMessage, data);
    } else if (statusCode >= 500) {
      if (statusCode === 503) {
        return this.serviceUnavailable(message || defaultMessage, data);
      }
      return this.internalServerError(message || defaultMessage, data);
    }

    return this.success(data, message || 'success');
  }

  /**
   * 发送响应到客户端
   * @param {object} res Express响应对象
   * @param {number} statusCode HTTP状态码
   * @param {object} response 统一格式的响应对象
   */
  static send(res, statusCode, response) {
    res.status(statusCode).json(response);
  }

  /**
   * 快速发送成功响应
   * @param {object} res Express响应对象
   * @param {object} data 响应数据
   * @param {string} message 响应消息
   */
  static sendSuccess(res, data = null, message = 'success') {
    this.send(res, 200, this.success(data, message));
  }

  /**
   * 快速发送错误响应
   * @param {object} res Express响应对象
   * @param {number} statusCode HTTP状态码
   * @param {string} message 错误消息
   * @param {object} data 错误详情
   */
  static sendError(res, statusCode, message = null, data = null) {
    this.send(res, statusCode, this.fromStatus(statusCode, message, data));
  }

  /**
   * 便捷发送错误响应（兼容Express的res参数优先模式）
   * @param {object} res Express响应对象
   * @param {string} message 错误消息
   * @param {number} statusCode HTTP状态码
   * @param {object} data 错误详情
   */
  static error(res, message = null, statusCode = 500, data = null) {
    this.sendError(res, statusCode, message, data);
  }
}

module.exports = ResponseUtil;