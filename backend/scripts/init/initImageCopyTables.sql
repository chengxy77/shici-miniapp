-- 图片文案生成器功能数据库初始化脚本
-- 数据库: shici_miniapp
-- 版本: 1.0
-- 创建时间: 2025-11-28

-- 使用数据库
USE shici_miniapp;

-- 设置字符集
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================
-- 1. 图片上传记录表
-- ============================================
CREATE TABLE IF NOT EXISTS `image_uploads` (
  `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `upload_id` varchar(64) NOT NULL COMMENT '上传记录唯一标识',
  `user_id` int(11) NOT NULL DEFAULT '0' COMMENT '用户ID（0表示匿名用户）',
  `original_filename` varchar(255) NOT NULL COMMENT '原始文件名',
  `file_path` varchar(500) NOT NULL COMMENT '文件存储路径',
  `file_url` varchar(500) NOT NULL COMMENT '文件访问URL',
  `file_size` int(11) NOT NULL DEFAULT '0' COMMENT '文件大小（字节）',
  `file_format` varchar(10) NOT NULL COMMENT '文件格式（jpg、png等）',
  `mime_type` varchar(100) NOT NULL COMMENT 'MIME类型',
  `width` int(11) DEFAULT NULL COMMENT '图片宽度',
  `height` int(11) DEFAULT NULL COMMENT '图片高度',
  `upload_ip` varchar(45) DEFAULT NULL COMMENT '上传IP地址',
  `user_agent` text COMMENT '用户代理信息',
  `status` tinyint(1) NOT NULL DEFAULT '1' COMMENT '处理状态：1-处理中，2-成功，3-失败',
  `error_message` text COMMENT '错误信息',
  `ai_description` json DEFAULT NULL COMMENT 'AI图片识别结果',
  `embedding_vector` json DEFAULT NULL COMMENT '文本嵌入向量',
  `match_result` json DEFAULT NULL COMMENT '向量搜索匹配结果',
  `generated_copy` text COMMENT '生成的文案',
  `processing_time` int(11) DEFAULT NULL COMMENT '处理耗时（毫秒）',
  `share_count` int(11) NOT NULL DEFAULT '0' COMMENT '分享次数',
  `like_count` int(11) NOT NULL DEFAULT '0' COMMENT '点赞次数',
  `favorite_count` int(11) NOT NULL DEFAULT '0' COMMENT '收藏次数',
  `is_public` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否公开（0-私有，1-公开）',
  `is_featured` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否精选（0-普通，1-精选）',
  `device_info` json DEFAULT NULL COMMENT '设备信息',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `delete_time` datetime DEFAULT NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_upload_id` (`upload_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_status` (`status`),
  KEY `idx_create_time` (`create_time`),
  KEY `idx_update_time` (`update_time`),
  KEY `idx_is_public` (`is_public`),
  KEY `idx_is_featured` (`is_featured`),
  KEY `idx_user_create` (`user_id`, `create_time`),
  CONSTRAINT `fk_image_uploads_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='图片上传记录表';

-- ============================================
-- 2. 向量搜索缓存表
-- ============================================
CREATE TABLE IF NOT EXISTS `vector_search_cache` (
  `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `cache_key` varchar(255) NOT NULL COMMENT '缓存键（MD5）',
  `query_vector` json NOT NULL COMMENT '查询向量',
  `search_params` json DEFAULT NULL COMMENT '搜索参数',
  `search_result` json NOT NULL COMMENT '搜索结果',
  `hit_count` int(11) NOT NULL DEFAULT '1' COMMENT '命中次数',
  `match_count` int(11) DEFAULT NULL COMMENT '匹配数量',
  `avg_similarity` decimal(3,2) DEFAULT NULL COMMENT '平均相似度',
  `processing_time` int(11) DEFAULT NULL COMMENT '处理时间（毫秒）',
  `expire_time` datetime NOT NULL COMMENT '过期时间',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_cache_key` (`cache_key`),
  KEY `idx_expire_time` (`expire_time`),
  KEY `idx_create_time` (`create_time`),
  KEY `idx_hit_count` (`hit_count`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='向量搜索缓存表';

-- ============================================
-- 3. 用户操作记录表
-- ============================================
CREATE TABLE IF NOT EXISTS `user_image_actions` (
  `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `user_id` int(11) NOT NULL COMMENT '用户ID',
  `upload_id` varchar(64) NOT NULL COMMENT '上传记录ID',
  `action_type` varchar(20) NOT NULL COMMENT '操作类型：view-查看，like-点赞，favorite-收藏，share-分享，copy-复制，regenerate-重新生成',
  `action_data` json DEFAULT NULL COMMENT '操作数据',
  `device_info` json DEFAULT NULL COMMENT '设备信息',
  `ip_address` varchar(45) DEFAULT NULL COMMENT 'IP地址',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_upload_id` (`upload_id`),
  KEY `idx_action_type` (`action_type`),
  KEY `idx_create_time` (`create_time`),
  KEY `idx_user_action` (`user_id`, `action_type`, `create_time`),
  KEY `idx_upload_action` (`upload_id`, `action_type`, `create_time`),
  CONSTRAINT `fk_user_actions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户操作记录表';

-- ============================================
-- 4. 系统配置表（扩展）
-- ============================================
CREATE TABLE IF NOT EXISTS `system_config` (
  `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `config_key` varchar(100) NOT NULL COMMENT '配置键',
  `config_value` text NOT NULL COMMENT '配置值',
  `config_type` varchar(20) NOT NULL DEFAULT 'string' COMMENT '配置类型：string-字符串，number-数字，boolean-布尔值，json-JSON对象',
  `config_group` varchar(50) NOT NULL DEFAULT 'general' COMMENT '配置分组',
  `description` varchar(255) DEFAULT NULL COMMENT '配置描述',
  `is_encrypted` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否加密存储',
  `is_readonly` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否只读',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_config_key` (`config_key`),
  KEY `idx_config_group` (`config_group`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='系统配置表';

-- ============================================
-- 5. 插入默认配置
-- ============================================
INSERT IGNORE INTO `system_config` (`config_key`, `config_value`, `config_type`, `config_group`, `description`) VALUES
-- AI服务配置
('ai_service.enabled', 'true', 'boolean', 'ai_service', '是否启用AI服务'),
('ai_service.vision_model', 'doubao-seed-1.6', 'string', 'ai_service', '图片识别模型'),
('ai_service.embedding_model', 'doubao-embedding-large-text-250515', 'string', 'ai_service', '文本嵌入模型'),
('ai_service.text_model', 'doubao-pro-4k', 'string', 'ai_service', '文案生成模型'),
('ai_service.max_file_size', '5242880', 'number', 'ai_service', '最大文件大小（字节）'),
('ai_service.supported_formats', '["jpg","jpeg","png"]', 'json', 'ai_service', '支持的文件格式'),
('ai_service.timeout', '30000', 'number', 'ai_service', 'AI服务超时时间（毫秒）'),

-- 缓存配置
('cache.ai_result_ttl', '7200', 'number', 'cache', 'AI识别结果缓存时间（秒）'),
('cache.vector_search_ttl', '604800', 'number', 'cache', '向量搜索缓存时间（秒）'),
('cache.generated_copy_ttl', '86400', 'number', 'cache', '生成文案缓存时间（秒）'),
('cache.user_history_ttl', '3600', 'number', 'cache', '用户历史缓存时间（秒）'),

-- Qdrant配置
('qdrant.collection_name', 'poems_collection', 'string', 'qdrant', 'Qdrant集合名称'),
('qdrant.vector_size', '2048', 'number', 'qdrant', '向量维度'),
('qdrant.distance_metric', 'Cosine', 'string', 'qdrant', '距离度量'),
('qdrant.search_limit', '3', 'number', 'qdrant', '默认搜索限制'),
('qdrant.score_threshold', '0.6', 'number', 'qdrant', '相似度阈值'),

-- 业务配置
('business.anonymous_user_id', '1', 'number', 'business', '匿名用户ID'),
('business.max_retry_count', '30', 'number', 'business', '最大重试次数'),
('business.max_history_records', '50', 'number', 'business', '最大历史记录数'),
('business.upload_rate_limit', '5', 'number', 'business', '上传频率限制（每分钟）'),
('business.regenerate_rate_limit', '2', 'number', 'business', '重新生成频率限制（每5分钟）');

-- ============================================
-- 6. 创建索引优化
-- ============================================

-- 为image_uploads表添加复合索引
ALTER TABLE `image_uploads` ADD INDEX `idx_user_status_time` (`user_id`, `status`, `create_time`);
ALTER TABLE `image_uploads` ADD INDEX `idx_public_featured` (`is_public`, `is_featured`, `create_time`);
ALTER TABLE `image_uploads` ADD INDEX `idx_status_time` (`status`, `create_time`);

-- 为vector_search_cache表添加复合索引
ALTER TABLE `vector_search_cache` ADD INDEX `idx_expire_create` (`expire_time`, `create_time`);
ALTER TABLE `vector_search_cache` ADD INDEX `idx_hit_create` (`hit_count`, `create_time`);

-- 为user_image_actions表添加复合索引
ALTER TABLE `user_image_actions` ADD INDEX `idx_user_upload_type_time` (`user_id`, `upload_id`, `action_type`, `create_time`);

-- ============================================
-- 7. 创建视图（可选）
-- ============================================

-- 用户统计视图
CREATE OR REPLACE VIEW `v_user_image_stats` AS
SELECT
    u.id as user_id,
    u.username,
    COUNT(iu.id) as total_uploads,
    SUM(CASE WHEN iu.status = 2 THEN 1 ELSE 0 END) as successful_uploads,
    SUM(CASE WHEN iu.status = 3 THEN 1 ELSE 0 END) as failed_uploads,
    SUM(iu.like_count) as total_likes,
    SUM(iu.share_count) as total_shares,
    SUM(iu.favorite_count) as total_favorites,
    AVG(iu.processing_time) as avg_processing_time,
    MAX(iu.create_time) as last_upload_time
FROM `users` u
LEFT JOIN `image_uploads` iu ON u.id = iu.user_id
WHERE iu.delete_time IS NULL OR u.id = 0
GROUP BY u.id, u.username;

-- 热门文案视图
CREATE OR REPLACE VIEW `v_popular_copies` AS
SELECT
    upload_id,
    generated_copy,
    like_count,
    share_count,
    favorite_count,
    (like_count * 1 + share_count * 2 + favorite_count * 3) as popularity_score,
    create_time
FROM `image_uploads`
WHERE status = 2
  AND is_public = 1
  AND generated_copy IS NOT NULL
  AND delete_time IS NULL
ORDER BY popularity_score DESC, create_time DESC;

-- ============================================
-- 8. 创建触发器（可选）
-- ============================================

-- 自动统计触发器
DELIMITER //
CREATE TRIGGER IF NOT EXISTS `tr_update_like_count`
AFTER INSERT ON `user_image_actions`
FOR EACH ROW
BEGIN
    IF NEW.action_type = 'like' THEN
        UPDATE `image_uploads`
        SET like_count = like_count + 1,
            update_time = NOW()
        WHERE upload_id = NEW.upload_id;
    END IF;
END//

CREATE TRIGGER IF NOT EXISTS `tr_update_share_count`
AFTER INSERT ON `user_image_actions`
FOR EACH ROW
BEGIN
    IF NEW.action_type = 'share' THEN
        UPDATE `image_uploads`
        SET share_count = share_count + 1,
            update_time = NOW()
        WHERE upload_id = NEW.upload_id;
    END IF;
END//

CREATE TRIGGER IF NOT EXISTS `tr_update_favorite_count`
AFTER INSERT ON `user_image_actions`
FOR EACH ROW
BEGIN
    IF NEW.action_type = 'favorite' THEN
        UPDATE `image_uploads`
        SET favorite_count = favorite_count + 1,
            update_time = NOW()
        WHERE upload_id = NEW.upload_id;
    END IF;
END//
DELIMITER ;

-- ============================================
-- 9. 设置外键约束
-- ============================================
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================
-- 10. 完成提示
-- ============================================
SELECT '图片文案生成器数据库表创建完成！' as message;

-- 显示创建的表
SHOW TABLES LIKE 'image_uploads';
SHOW TABLES LIKE 'vector_search_cache';
SHOW TABLES LIKE 'user_image_actions';

-- 显示插入的配置数量
SELECT COUNT(*) as config_count FROM system_config WHERE config_group IN ('ai_service', 'cache', 'qdrant', 'business');

-- ============================================
-- 11. 使用说明
-- ============================================
/*
数据库初始化完成后的使用说明：

1. 基础功能：
   - 图片上传记录存储在 image_uploads 表
   - 用户操作记录存储在 user_image_actions 表
   - 系统配置存储在 system_config 表

2. 缓存策略：
   - AI识别结果：缓存2小时（7200秒）
   - 向量搜索结果：缓存7天（604800秒）
   - 生成文案：缓存24小时（86400秒）
   - 用户历史：缓存1小时（3600秒）

3. 性能优化：
   - 已创建必要的索引
   - 提供统计视图
   - 支持触发器自动统计

4. 数据维护：
   - 软删除机制（delete_time字段）
   - 自动更新时间戳
   - 外键约束保护数据完整性

5. 监控指标：
   - 上传成功率
   - 处理时间统计
   - 用户行为分析
   - 热门内容排行
*/