-- =====================================================================
-- seeds/001_categories.sql – Danh mục (dữ liệu cấu hình, KHÔNG phải số liệu thống kê)
-- =====================================================================

INSERT INTO poi_categories (code, name_vi, color, icon, sort_order) VALUES
 ('education',     'Giáo dục',   '#2563EB', 'graduation-cap', 1),
 ('health',        'Y tế',       '#DC2626', 'heart-pulse',    2),
 ('food',          'Ăn uống',    '#EA580C', 'utensils',       3),
 ('shopping',      'Mua sắm',    '#DB2777', 'shopping-bag',   4),
 ('finance',       'Tài chính',  '#059669', 'landmark',       5),
 ('lodging',       'Lưu trú',    '#7C3AED', 'bed',            6),
 ('transport',     'Giao thông', '#0891B2', 'bus',            7),
 ('government',    'Hành chính', '#1E3A8A', 'building-2',     8),
 ('entertainment', 'Giải trí',   '#CA8A04', 'ticket',         9),
 ('other',         'Khác',       '#64748B', 'map-pin',       10)
ON CONFLICT (code) DO NOTHING;

INSERT INTO business_categories (code, name_vi, vsic_section, color, sort_order) VALUES
 ('retail',          'Bán lẻ',                       'G', '#DB2777', 1),
 ('food_service',    'Dịch vụ ăn uống',              'I', '#EA580C', 2),
 ('accommodation',   'Lưu trú',                      'I', '#7C3AED', 3),
 ('finance',         'Tài chính – ngân hàng',        'K', '#059669', 4),
 ('health_services', 'Y tế – dược',                  'Q', '#DC2626', 5),
 ('education',       'Giáo dục – đào tạo',           'P', '#2563EB', 6),
 ('office',          'Văn phòng – dịch vụ chuyên môn','M', '#0F2747', 7),
 ('personal_services','Dịch vụ cá nhân',             'S', '#0891B2', 8),
 ('auto_services',   'Ô tô – xe máy – xăng dầu',     'G', '#CA8A04', 9),
 ('manufacturing_craft','Sản xuất – thủ công',       'C', '#92400E', 10),
 ('other',           'Khác',                         NULL,'#64748B', 11)
ON CONFLICT (code) DO NOTHING;
