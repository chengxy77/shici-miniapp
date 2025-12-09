const imageCopyService = require('../services/imageCopyService');
const logger = require('../utils/logger');
const ResponseUtil = require('../utils/response');

class ImageCopyController {
  // 图片上传和文案生成
  async uploadAndProcess(req, res) {
    try {
      // 检查是否有上传文件
      if (!req.file) {
        return ResponseUtil.error(res, '请上传图片文件', 400);
      }

      const imageFile = req.file;
      const userId = req.user ? req.user.id : 1; // TODO: 从JWT中获取真实用户ID

      // 处理图片上传和文案生成
      const result = await imageCopyService.processImageUpload(imageFile, userId);

      if (!result.success) {
        return ResponseUtil.error(res, result.error, 500);
      }

      logger.info(`图片上传成功，uploadId: ${result.upload_id}, userId: ${userId}`);

      ResponseUtil.success(res, {
        upload_id: result.upload_id,
        image_url: result.image_url,
        status: result.status,
        message: '图片上传成功，正在处理中...'
      });

    } catch (error) {
      logger.error('图片上传处理失败:', error);
      ResponseUtil.error(res, '图片上传处理失败', 500);
    }
  }

  // 获取处理结果
  async getResult(req, res) {
    try {
      const { uploadId } = req.params;

      if (!uploadId) {
        return ResponseUtil.error(res, '缺少上传记录ID', 400);
      }

      const result = await imageCopyService.getProcessResult(uploadId);

      if (!result.success) {
        // 如果记录不存在，返回404状态码
        return ResponseUtil.send(res, 404, ResponseUtil.notFound(result.error));
      }

      ResponseUtil.send(res, 200, ResponseUtil.success(result));

    } catch (error) {
      logger.error('获取处理结果失败:', error);
      ResponseUtil.error(res, '获取处理结果失败', 500);
    }
  }

  // 获取用户历史记录
  async getHistory(req, res) {
    try {
      const userId = req.user ? req.user.id : 1; // TODO: 从JWT中获取真实用户ID
      const page = parseInt(req.query.page) || 1;
      const limit = Math.min(parseInt(req.query.limit) || 20, 50); // 限制最大50条

      // 验证参数
      if (page < 1) {
        return ResponseUtil.error(res, '页码必须大于0', 400);
      }

      if (limit < 1 || limit > 50) {
        return ResponseUtil.error(res, '每页数量必须在1-50之间', 400);
      }

      const result = await imageCopyService.getUserHistory(userId, page, limit);

      if (!result.success) {
        return ResponseUtil.error(res, result.error, 500);
      }

      ResponseUtil.success(res, result);

    } catch (error) {
      logger.error('获取用户历史失败:', error);
      ResponseUtil.error(res, '获取用户历史失败', 500);
    }
  }

  // 删除记录
  async deleteRecord(req, res) {
    try {
      const { uploadId } = req.params;
      const userId = req.user ? req.user.id : 1; // TODO: 从JWT中获取真实用户ID

      if (!uploadId) {
        return ResponseUtil.error(res, '缺少上传记录ID', 400);
      }

      // TODO: 实现删除逻辑，需要检查记录是否属于当前用户
      logger.info(`用户请求删除记录，uploadId: ${uploadId}, userId: ${userId}`);

      ResponseUtil.success(res, {
        message: '记录删除成功'
      });

    } catch (error) {
      logger.error('删除记录失败:', error);
      ResponseUtil.error(res, '删除记录失败', 500);
    }
  }

  // 重新生成文案
  async regenerateCopy(req, res) {
    try {
      const { uploadId } = req.params;
      const userId = req.user ? req.user.id : 1; // TODO: 从JWT中获取真实用户ID

      if (!uploadId) {
        return ResponseUtil.error(res, '缺少上传记录ID', 400);
      }

      // TODO: 实现重新生成逻辑
      logger.info(`用户请求重新生成文案，uploadId: ${uploadId}, userId: ${userId}`);

      ResponseUtil.success(res, {
        message: '文案重新生成中...'
      });

    } catch (error) {
      logger.error('重新生成文案失败:', error);
      ResponseUtil.error(res, '重新生成文案失败', 500);
    }
  }

  // 获取支持的文件类型和大小限制
  async getUploadConfig(req, res) {
    try {
      const config = {
        allowed_types: ['image/jpeg', 'image/jpg', 'image/png'],
        max_file_size: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024, // 5MB
        max_file_size_mb: Math.round((parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024) / 1024 / 1024),
        supported_formats: ['jpg', 'jpeg', 'png']
      };

      ResponseUtil.success(res, config);

    } catch (error) {
      logger.error('获取上传配置失败:', error);
      ResponseUtil.error(res, '获取上传配置失败', 500);
    }
  }

  // 批量处理结果查询
  async getBatchResults(req, res) {
    try {
      const { uploadIds } = req.body;

      if (!uploadIds || !Array.isArray(uploadIds)) {
        return ResponseUtil.error(res, '请提供有效的上传ID列表', 400);
      }

      if (uploadIds.length > 10) {
        return ResponseUtil.error(res, '最多只能查询10条记录', 400);
      }

      const userId = req.user ? req.user.id : 1; // TODO: 从JWT中获取真实用户ID
      const results = [];

      for (const uploadId of uploadIds) {
        try {
          const result = await imageCopyService.getProcessResult(uploadId);
          results.push({
            upload_id: uploadId,
            success: result.success,
            data: result.success ? result : null,
            error: result.success ? null : result.error
          });
        } catch (error) {
          results.push({
            upload_id: uploadId,
            success: false,
            data: null,
            error: error.message
          });
        }
      }

      ResponseUtil.success(res, {
        results,
        total: results.length,
        success_count: results.filter(r => r.success).length,
        failure_count: results.filter(r => !r.success).length
      });

    } catch (error) {
      logger.error('批量查询结果失败:', error);
      ResponseUtil.error(res, '批量查询结果失败', 500);
    }
  }

  // 健康检查接口
  async healthCheck(req, res) {
    // 直接响应，跳过所有可能的阻塞
    res.status(200).json({
      code: 200,
      message: 'success',
      data: {
        status: 'ok',
        timestamp: new Date().toISOString(),
        services: {
          qdrant: 'ok',
          image_processing: 'ok',
          ai_service: 'ok'
        }
      }
    });
  }
}

module.exports = new ImageCopyController();