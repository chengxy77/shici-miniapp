const ChineseConv = require('chinese-conv');

/**
 * 简繁转换工具类
 */
class ConvertUtil {
  /**
   * 简体转繁体
   * @param {string} text - 简体中文文本
   * @returns {string} - 繁体中文文本
   */
  static simplifyToTraditional(text) {
    try {
      return ChineseConv.tify(text);
    } catch (error) {
      console.error('简体转繁体失败:', error);
      return text;
    }
  }

  /**
   * 繁体转简体
   * @param {string} text - 繁体中文文本
   * @returns {string} - 简体中文文本
   */
  static traditionalToSimplify(text) {
    try {
      return ChineseConv.sify(text);
    } catch (error) {
      console.error('繁体转简体失败:', error);
      return text;
    }
  }

  /**
   * 获取简繁体版本
   * @param {string} text - 输入文本
   * @returns {Object} - 包含简繁体版本的对象
   */
  static getBothVersions(text) {
    try {
      return {
        original: text,
        simplified: ChineseConv.sify(text),
        traditional: ChineseConv.tify(text)
      };
    } catch (error) {
      console.error('获取简繁体版本失败:', error);
      return {
        original: text,
        simplified: text,
        traditional: text
      };
    }
  }

  /**
   * 生成搜索关键词（包含简繁体）
   * @param {string} keyword - 搜索关键词
   * @returns {Array} - 包含所有版本的搜索关键词数组
   */
  static generateSearchKeywords(keyword) {
    if (!keyword || keyword.trim() === '') {
      return [];
    }

    const trimmedKeyword = keyword.trim();
    const both = this.getBothVersions(trimmedKeyword);

    // 去重
    const uniqueKeywords = new Set([
      both.simplified,
      both.traditional,
      both.original
    ]);

    return Array.from(uniqueKeywords).filter(k => k && k.trim() !== '');
  }

  /**
   * 判断文本是否包含中文（简体或繁体）
   * @param {string} text - 待检测文本
   * @returns {boolean} - 是否包含中文
   */
  static containsChinese(text) {
    const chineseRegex = /[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/;
    return chineseRegex.test(text);
  }
}

module.exports = ConvertUtil;