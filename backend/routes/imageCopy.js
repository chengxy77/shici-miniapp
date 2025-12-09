const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');

// 导入控制器
const imageCopyController = require('../controllers/imageCopyController');
const authMiddleware = require('../middleware/auth');
// 导入限流中间件
const {
  uploadRateLimit,
  mediumRateLimit,
  looseRateLimit,
  strictRateLimit,
  loginRateLimit
} = require('../middleware/rateLimit');

// 配置文件上传
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024, // 5MB
    files: 1
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('仅支持JPG、PNG格式的图片'), false);
    }
  }
});

// 路由定义

/**
 * @swagger
 * /api/image-copy:
 *   post:
 *     summary: 上传图片并生成文案
 *     description: 用户上传图片，系统自动识别图片内容、匹配诗词并生成文案
 *     tags:
 *       - 图片文案生成器
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: 图片文件（支持JPG、PNG，最大5MB）
 *     responses:
 *       200:
 *         description: 上传成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 code:
 *                   type: integer
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: object
 *                   properties:
 *                     upload_id:
 *                       type: string
 *                       description: 上传记录ID
 *                     image_url:
 *                       type: string
 *                       description: 图片访问URL
 *                     status:
 *                       type: string
 *                       enum: [processing, completed, failed]
 *                       description: 处理状态
 *       400:
 *         description: 请求参数错误
 *       401:
 *         description: 未授权
 *       429:
 *         description: 请求过于频繁
 *       500:
 *         description: 服务器内部错误
 */
router.post('/',
  uploadRateLimit,
  authMiddleware.optionalAuth,
  upload.single('image'),
  imageCopyController.uploadAndProcess
);

/**
 * @swagger
 * /api/image-copy/config:
 *   get:
 *     summary: 获取上传配置
 *     description: 获取支持的文件类型、大小限制等配置信息
 *     tags:
 *       - 图片文案生成器
 *     responses:
 *       200:
 *         description: 配置信息
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 allowed_types:
 *                   type: array
 *                   items:
 *                     type: string
 *                   example: ["image/jpeg", "image/jpg", "image/png"]
 *                 max_file_size:
 *                   type: integer
 *                   description: 最大文件大小（字节）
 *                   example: 5242880
 *                 max_file_size_mb:
 *                   type: integer
 *                   description: 最大文件大小（MB）
 *                   example: 5
 *                 supported_formats:
 *                   type: array
 *                   items:
 *                     type: string
 *                   example: ["jpg", "jpeg", "png"]
 */
router.get('/config', imageCopyController.getUploadConfig);

/**
 * @swagger
 * /api/image-copy/health:
 *   get:
 *     summary: 服务健康检查
 *     description: 检查各个服务的健康状态
 *     tags:
 *       - 图片文案生成器
 *     responses:
 *       200:
 *         description: 健康状态
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   enum: [ok, degraded]
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 services:
 *                   type: object
 *                   properties:
 *                     qdrant:
 *                       type: string
 *                       enum: [ok, error]
 *                     image_processing:
 *                       type: string
 *                       enum: [ok, error]
 *                     ai_service:
 *                       type: string
 *                       enum: [ok, error]
 */
router.get('/health', imageCopyController.healthCheck);

/**
 * @swagger
 * /api/image-copy/batch:
 *   post:
 *     summary: 批量查询处理结果
 *     description: 批量查询多个上传记录的处理结果
 *     tags:
 *       - 图片文案生成器
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               uploadIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 maxItems: 10
 *                 description: 上传记录ID列表（最多10个）
 *     responses:
 *       200:
 *         description: 查询结果
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 results:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       upload_id:
 *                         type: string
 *                       success:
 *                         type: boolean
 *                       data:
 *                         type: object
 *                       error:
 *                         type: string
 *                 total:
 *                   type: integer
 *                 success_count:
 *                   type: integer
 *                 failure_count:
 *                   type: integer
 */
router.post('/batch',
  authMiddleware.auth,
  mediumRateLimit, // 每分钟最多10次查询
  imageCopyController.getBatchResults
);

/**
 * @swagger
 * /api/image-copy/{uploadId}:
 *   get:
 *     summary: 获取处理结果
 *     description: 根据上传记录ID获取图片识别和文案生成结果
 *     tags:
 *       - 图片文案生成器
 *     parameters:
 *       - in: path
 *         name: uploadId
 *         required: true
 *         schema:
 *           type: string
 *         description: 上传记录ID
 *     responses:
 *       200:
 *         description: 处理结果
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 code:
 *                   type: integer
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: object
 *                   properties:
 *                     upload_id:
 *                       type: string
 *                     status:
 *                       type: integer
 *                       enum: [1, 2, 3]
 *                       description: 处理状态（1-处理中，2-成功，3-失败）
 *                     image_url:
 *                       type: string
 *                     ai_description:
 *                       type: object
 *                       properties:
 *                         content:
 *                           type: string
 *                         mood:
 *                           type: string
 *                         lighting:
 *                           type: string
 *                         colors:
 *                           type: string
 *                         scene:
 *                           type: string
 *                     match_result:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           poem_id:
 *                             type: integer
 *                           title:
 *                             type: string
 *                           author:
 *                             type: string
 *                           similarity:
 *                             type: number
 *                     generated_copy:
 *                       type: string
 *                     error_message:
 *                       type: string
 *       404:
 *         description: 记录不存在
 */
router.get('/:uploadId', imageCopyController.getResult);

/**
 * @swagger
 * /api/image-copy/{uploadId}:
 *   delete:
 *     summary: 删除记录
 *     description: 删除指定的上传记录（需要认证）
 *     tags:
 *       - 图片文案生成器
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: uploadId
 *         required: true
 *         schema:
 *           type: string
 *         description: 上传记录ID
 *     responses:
 *       200:
 *         description: 删除成功
 *       401:
 *         description: 未授权
 *       404:
 *         description: 记录不存在
 */
router.delete('/:uploadId',
  authMiddleware.auth,
  imageCopyController.deleteRecord
);

/**
 * @swagger
 * /api/image-copy/{uploadId}/regenerate:
 *   post:
 *     summary: 重新生成文案
 *     description: 基于已识别的图片内容重新生成文案
 *     tags:
 *       - 图片文案生成器
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: uploadId
 *         required: true
 *         schema:
 *           type: string
 *         description: 上传记录ID
 *     responses:
 *       200:
 *         description: 重新生成成功
 *       401:
 *         description: 未授权
 *       404:
 *         description: 记录不存在
 */
router.post('/:uploadId/regenerate',
  authMiddleware.auth,
  looseRateLimit, // 5分钟内最多2次重新生成
  imageCopyController.regenerateCopy
);

/**
 * @swagger
 * /api/image-copy/history:
 *   get:
 *     summary: 获取用户历史记录
 *     description: 获取当前用户的图片文案生成历史记录（需要认证）
 *     tags:
 *       - 图片文案生成器
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *           minimum: 1
 *         description: 页码
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *           minimum: 1
 *           maximum: 50
 *         description: 每页数量（最大50）
 *     responses:
 *       200:
 *         description: 历史记录
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total:
 *                   type: integer
 *                 list:
 *                   type: array
 *                   items:
 *                     type: object
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     current_page:
 *                       type: integer
 *                     per_page:
 *                       type: integer
 *                     total:
 *                       type: integer
 *                     total_pages:
 *                       type: integer
 *                     has_next:
 *                       type: boolean
 *                     has_prev:
 *                       type: boolean
 */
router.get('/history',
  authMiddleware.auth,
  looseRateLimit, // 每分钟最多20次查询
  imageCopyController.getHistory
);

// 错误处理中间件
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        code: 400,
        message: '图片文件过大，请压缩后重试',
        error: 'File too large'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        code: 400,
        message: '只能上传一个文件',
        error: 'Too many files'
      });
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        code: 400,
        message: '上传字段名错误，请使用image字段',
        error: 'Unexpected field'
      });
    }
  }

  if (error.message.includes('仅支持')) {
    return res.status(400).json({
      code: 400,
      message: error.message,
      error: 'Unsupported file type'
    });
  }

  next(error);
});

module.exports = router;