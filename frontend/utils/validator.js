/**
 * 参数校验工具
 * 符合微信小程序开发规范
 */

const Validator = {
  /**
   * 校验邮箱格式
   * @param {string} email
   * @returns {boolean}
   */
  isEmail(email) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailPattern.test(email)
  },

  /**
   * 校验手机号格式（中国大陆）
   * @param {string} phone
   * @returns {boolean}
   */
  isPhone(phone) {
    const phonePattern = /^1[3-9]\d{9}$/
    return phonePattern.test(phone)
  },

  /**
   * 校验身份证号
   * @param {string} idCard
   * @returns {boolean}
   */
  isIdCard(idCard) {
    const idCardPattern = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/
    return idCardPattern.test(idCard)
  },

  /**
   * 校验密码强度
   * 至少8位，包含字母和数字
   * @param {string} password
   * @returns {boolean}
   */
  isStrongPassword(password) {
    if (password.length < 8) return false
    const hasLetter = /[a-zA-Z]/.test(password)
    const hasNumber = /\d/.test(password)
    return hasLetter && hasNumber
  },

  /**
   * 校验用户名
   * 3-20位，只能包含字母、数字、下划线
   * @param {string} username
   * @returns {boolean}
   */
  isValidUsername(username) {
    const usernamePattern = /^[a-zA-Z0-9_]{3,20}$/
    return usernamePattern.test(username)
  },

  /**
   * 校验URL格式
   * @param {string} url
   * @returns {boolean}
   */
  isUrl(url) {
    try {
      new URL(url)
      return true
    } catch {
      return false
    }
  },

  /**
   * 校验年龄范围
   * @param {number} age
   * @param {number} min
   * @param {number} max
   * @returns {boolean}
   */
  isAgeRange(age, min = 0, max = 150) {
    return !isNaN(age) && age >= min && age <= max
  },

  /**
   * 校验字符串长度
   * @param {string} str
   * @param {number} min
   * @param {number} max
   * @returns {boolean}
   */
  isLength(str, min = 0, max = Infinity) {
    if (typeof str !== 'string') return false
    return str.length >= min && str.length <= max
  },

  /**
   * 校验是否为空
   * @param {any} value
   * @returns {boolean}
   */
  isEmpty(value) {
    return value === null ||
           value === undefined ||
           value === '' ||
           (Array.isArray(value) && value.length === 0) ||
           (typeof value === 'object' && Object.keys(value).length === 0)
  },

  /**
   * 表单校验
   * @param {object} formData 表单数据
   * @param {object} rules 校验规则
   * @returns {object} 校验结果 { isValid: boolean, errors: object }
   */
  validateForm(formData, rules) {
    const errors = {}

    Object.keys(rules).forEach(field => {
      const value = formData[field]
      const rule = rules[field]

      // 必填校验
      if (rule.required && this.isEmpty(value)) {
        errors[field] = rule.message || `${rule.label || field}不能为空`
        return
      }

      // 如果值不为空才进行其他校验
      if (!this.isEmpty(value)) {
        // 类型校验
        if (rule.type) {
          switch (rule.type) {
            case 'email':
              if (!this.isEmail(value)) {
                errors[field] = rule.message || '邮箱格式不正确'
              }
              break
            case 'phone':
              if (!this.isPhone(value)) {
                errors[field] = rule.message || '手机号格式不正确'
              }
              break
            case 'idCard':
              if (!this.isIdCard(value)) {
                errors[field] = rule.message || '身份证号格式不正确'
              }
              break
            case 'password':
              if (!this.isStrongPassword(value)) {
                errors[field] = rule.message || '密码至少8位，必须包含字母和数字'
              }
              break
            case 'username':
              if (!this.isValidUsername(value)) {
                errors[field] = rule.message || '用户名3-20位，只能包含字母、数字、下划线'
              }
              break
            case 'url':
              if (!this.isUrl(value)) {
                errors[field] = rule.message || 'URL格式不正确'
              }
              break
            case 'number':
              if (isNaN(value)) {
                errors[field] = rule.message || '必须是数字'
              }
              break
          }
        }

        // 长度校验
        if (rule.minLength || rule.maxLength) {
          if (!this.isLength(value, rule.minLength, rule.maxLength)) {
            errors[field] = rule.message ||
              `${rule.label || field}长度应在${rule.minLength || 0}-${rule.maxLength || '无限'}之间`
          }
        }

        // 数值范围校验
        if (rule.min !== undefined || rule.max !== undefined) {
          const numValue = Number(value)
          if (!isNaN(numValue)) {
            if (rule.min !== undefined && numValue < rule.min) {
              errors[field] = rule.message || `${rule.label || field}不能小于${rule.min}`
            }
            if (rule.max !== undefined && numValue > rule.max) {
              errors[field] = rule.message || `${rule.label || field}不能大于${rule.max}`
            }
          }
        }

        // 正则表达式校验
        if (rule.pattern && !(rule.pattern instanceof RegExp)) {
          rule.pattern = new RegExp(rule.pattern)
        }
        if (rule.pattern && !rule.pattern.test(value)) {
          errors[field] = rule.message || `${rule.label || field}格式不正确`
        }

        // 自定义校验函数
        if (rule.validator && typeof rule.validator === 'function') {
          const result = rule.validator(value)
          if (result !== true) {
            errors[field] = typeof result === 'string' ? result : (rule.message || `${rule.label || field}校验失败`)
          }
        }
      }
    })

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    }
  },

  /**
   * 校验并显示错误信息
   * @param {object} formData
   * @param {object} rules
   * @returns {boolean}
   */
  validateAndShowError(formData, rules) {
    const result = this.validateForm(formData, rules)

    if (!result.isValid) {
      // 显示第一个错误信息
      const firstError = Object.values(result.errors)[0]
      wx.showToast({
        title: firstError,
        icon: 'none',
        duration: 2000
      })
    }

    return result.isValid
  }
}

module.exports = Validator