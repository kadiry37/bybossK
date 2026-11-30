UPDATE `settings`
SET `setting_value` = CASE
    WHEN `setting_key` IN ('site_phone', 'site_whatsapp') THEN '+90 532 567 45 37'
    ELSE ''
END
WHERE `setting_key` IN (
    'site_phone', 'site_phone_2', 'site_whatsapp',
    'site_phone_en', 'site_phone_2_en', 'site_whatsapp_en',
    'site_phone_ar', 'site_phone_2_ar', 'site_whatsapp_ar'
);
