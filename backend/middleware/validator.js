/**
 * 参数校验中间件
 * 符合微信小程序开发规范
 */
const Joi = require('joi');
const logger = require('../utils/logger');

// 用户注册参数校验规则
const validateUserCreate = {
  body: Joi.object({
    username: Joi.string()
      .alphanum()
      .min(3)
      .max(30)
      .required()
      .messages({
        'string.alphanum': '用户名只能包含字母和数字',
        'string.min': '用户名至少3个字符',
        'string.max': '用户名不能超过30个字符',
        'any.required': '用户名不能为空'
      }),
    nickname: Joi.string()
      .min(1)
      .max(50)
      .required()
      .messages({
        'string.min': '昵称不能为空',
        'string.max': '昵称不能超过50个字符',
        'any.required': '昵称不能为空'
      }),
    email: Joi.string()
      .email()
      .optional()
      .messages({
        'string.email': '邮箱格式不正确'
      }),
    phone: Joi.string()
      .pattern(/^1[3-9]\d{9}$/)
      .optional()
      .messages({
        'string.pattern.base': '手机号格式不正确'
      }),
    password: Joi.string()
      .pattern(/^[a-zA-Z0-9]{6,30}$/)
      .when Joi.ref('wx_openid'), {
        is: Joi.exist(),
        then: Joi.optional(),
        otherwise: Joi.required()
      })
      .messages({
        'string.pattern.base': '密码只能包含字母和数字，长度6-30位',
        'any.required': '密码不能为空'
      })
  })
};

// 用户更新参数校验规则
const validateUserUpdate = {
  body: Joi.object({
    nickname: Joi.string()
      .min(1)
      .max(50)
      .optional(),
    email: Joi.string()
      .email()
      .optional()
      .messages({
        'string.email': '邮箱格式不正确'
      }),
    phone: Joi.string()
      .pattern(/^1[3-9]\d{9}$/)
      .optional()
      .messages({
        'string.pattern.base': '手机号格式不正确'
      }),
    avatar_url: Joi.string()
      .uri()
      .optional()
      .messages({
        'string.uri': '头像URL格式不正确'
      })
  })
};

// 诗词相关参数校验规则
const validatePoemCreate = {
  body: Joi.object({
    title: Joi.string()
      .min(1)
      .max(100)
      .required()
      .messages({
        'string.min': '诗词标题不能为空',
        'string.max': '诗词标题不能超过100个字符',
        'any.required': '诗词标题不能为空'
      }),
    author_name: Joi.string()
      .min(1)
      .max(50)
      .required()
      .messages({
        'string.min': '作者姓名不能为空',
        'string.max': '作者姓名不能超过50个字符',
        'any.required': '作者姓名不能为空'
      }),
    dynasty: Joi.string()
      .valid('先秦', '汉', '魏晋', '南北朝', '隋', '唐', '五代', '宋', '辽', '金', '元', '明', '清', '现代')
      .required()
      .messages({
        'any.only': '朝代必须是有效的朝代名称',
        'any.required': '朝代不能为空'
      }),
    content: Joi.string()
      .min(10)
      .required()
      .messages({
        'string.min': '诗词内容至少10个字符',
        'any.required': '诗词内容不能为空'
      }),
    content_with_pinyin: Joi.string()
      .optional(),
    translation: Joi.string()
      .optional(),
    annotation: Joi.string()
      .optional(),
    appreciation: Joi.string()
      .optional(),
    difficulty_level: Joi.string()
      .valid('easy', 'medium', 'hard')
      .default('easy')
      .messages({
        'any.only': '难度级别只能是easy、medium或hard'
      }),
    grade_range: Joi.string()
      .pattern(/^[1-6]-[1-6]$/)
      .optional()
      .messages({
        'string.pattern.base': '年级范围格式不正确，应为1-6'
      }),
    tags: Joi.array()
      .items(Joi.string().max(20))
      .max(10)
      .optional()
      .messages({
        'array.max': '标签不能超过10个'
      })
  })
};

// 学习记录参数校验规则
const validateLearningCreate = {
  body: Joi.object({
    poem_id: Joi.number()
      .integer()
      .positive()
      .required()
      .messages({
        'number.base': '诗词ID必须是数字',
        'number.integer': '诗词ID必须是整数',
        'number.positive': '诗词ID必须是正数',
        'any.required': '诗词ID不能为空'
      }),
    current_stage: Joi.string()
      .valid('listen', 'understand', 'follow', 'recite', 'completed')
      .default('listen')
      .messages({
        'any.only': '学习阶段必须是listen、understand、follow、recite或completed之一'
      }),
    completion_rate: Joi.number()
      .min(0)
      .max(100)
      .default(0)
      .messages({
        'number.min': '完成率不能小于0',
        'number.max': '完成率不能大于100'
      }),
    study_duration: Joi.number()
      .integer()
      .min(0)
      .default(0)
      .messages({
        'number.min': '学习时长不能为负数'
      })
  })
};

// 分页参数校验规则
const validatePagination = {
  query: Joi.object({
    page: Joi.number()
      .integer()
      .min(1)
      .default(1)
      .messages({
        'number.base': '页码必须是数字',
        'number.integer': '页码必须是整数',
        'number.min': '页码必须大于0'
      }),
    limit: Joi.number()
      .integer()
      .min(1)
      .max(100)
      .default(10)
      .messages({
        'number.base': '每页数量必须是数字',
        'number.integer': '每页数量必须是整数',
        'number.min': '每页数量必须大于0',
        'number.max': '每页数量不能超过100'
      }),
    sort: Joi.string()
      .valid('created_at', 'updated_at', 'title', 'author_name')
      .default('created_at')
      .optional()
      .messages({
        'any.only': '排序字段不正确'
      }),
    order: Joi.string()
      .valid('asc', 'desc')
      .default('desc')
      .optional()
      .messages({
        'any.only': '排序方向只能是asc或desc'
      })
  })
};

// 通用校验中间件
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req, {
      abortEarly: false,
      allowUnknown: false,
      stripUnknown: true
    });

    if (error) {
      // 格式化错误信息
      const errors = error.details.map(detail => {
        const field = detail.path.join('.');
        const message = detail.message.replace(/"/g, '');
        return {
          field,
          message,
          value: detail.context?.value
        };
      });

      logger.warn('参数校验失败', {
        url: req.url,
        method: req.method,
        errors: errors
      });

      return res.status(400).json({
        code: 40001,
        message: '参数校验失败',
        data: errors,
        timestamp: Date.now()
      });
    }

    // 将校验后的值赋回req对象
    req.validated = value;
    next();
  };
};

module.exports = {
  validate,
  validateUserCreate,
  validateUserUpdate,
  validatePoemCreate,
  validateLearningCreate,
  validatePagination
};