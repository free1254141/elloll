-- Add Underwear & Boxers category and enrich all 6 newly added products + 9 short-description older products
INSERT INTO public.categories (name, slug)
VALUES ('ملابس داخلية وبوكسرات', 'underwear-boxers')
ON CONFLICT (slug) DO NOTHING;

-- 1. Off-white alo tie-dye long-sleeve shirt (350 EGP)
UPDATE public.products
SET
  name = 'قميص رجالي أوف وايت تاي داي بطبعة alo',
  category_id = (SELECT id FROM public.categories WHERE slug = 'tshirts-tops' LIMIT 1),
  description = 'قميص رجالي عصري بأكمام طويلة وياقة بأزرار باللون الأوف وايت مع تأثير تاي داي رمادي وطبعة alo السوداء الجريئة، خامة خفيفة مريحة مثالية للخروجات الكاجوال والستريت وير.',
  seo_title = 'قميص رجالي أوف وايت تاي داي بطبعة alo أنيق | elloll',
  seo_description = 'اشتري قميص رجالي أوف وايت تاي داي بأكمام طويلة وطبعة alo العصرية بسعر 350 جنيه من متجر elloll، خامة مريحة مع دفع عند الاستلام وشحن لجميع محافظات مصر.',
  seo_keywords = 'قميص رجالي تاي داي, قميص أوف وايت مطبوع, قميص alo رجالي, قمصان كاجوال شبابي, ملابس رجالي مصر, elloll, white tie dye alo shirt'
WHERE id = 'f655668d-aecb-4ce4-a5d7-296296635b40';

-- 2. Black polar fleece half-zip sweatshirt with embroidered alo logo (900 EGP)
UPDATE public.products
SET
  name = 'سويت شيرت بولار أسود نصف سحاب بشعار alo',
  category_id = (SELECT id FROM public.categories WHERE slug = 'hoodies-sweatshirts' LIMIT 1),
  description = 'سويت شيرت رجالي شتوي فاخر من خامة البولار فليس الدافئة باللون الأسود، مزود بياقة عالية ونصف سحاب (Half-Zip) وشعار alo مطرز باللون البيج على الصدر مع أساور مضلعة مريحة.',
  seo_title = 'سويت شيرت بولار أسود نصف سحاب بشعار alo | elloll',
  seo_description = 'تسوق سويت شيرت بولار فليس أسود بنصف سحاب وشعار alo مطرز دافئ بسعر 900 جنيه من متجر elloll، خامة شتوية فاخرة ودفع عند الاستلام مع شحن سريع لكل مصر.',
  seo_keywords = 'سويت شيرت بولار أسود, سويت شيرت نصف سحاب, سويت شيرت alo, ملابس شتوية رجالي مصر, سويت شيرت فليس دافئ, elloll, black polar half zip alo sweatshirt'
WHERE id = '0b4ee71a-1b86-4bd9-a770-d9f90ea3b978';

-- 3. Light heather grey cotton boxer briefs with red waistband (150 EGP)
UPDATE public.products
SET
  name = 'بوكسر رجالي قطن رمادي فاتح باستك أحمر',
  category_id = (SELECT id FROM public.categories WHERE slug = 'underwear-boxers' LIMIT 1),
  description = 'بوكسر رجالي مريح من القطن المصري الناعم المخلوط بالليكرا المرنة باللون الرمادي الفاتح الميلانج مع أستك خصر عريض باللون الأحمر يمنحك ثباتاً وتهوية ممتازة طوال اليوم.',
  seo_title = 'بوكسر رجالي قطن رمادي فاتح باستك أحمر | elloll',
  seo_description = 'اطلب بوكسر رجالي قطن ليكرا رمادي فاتح باستك أحمر مريح وثابت بسعر 150 جنيه من متجر elloll، تهوية ممتازة ودفع عند الاستلام مع شحن سريع لجميع محافظات مصر.',
  seo_keywords = 'بوكسر رجالي قطن, بوكسر رمادي باستك أحمر, ملابس داخلية رجالي مصر, بوكسر قطن ليكرا, شورت داخلي مريح, elloll, grey cotton boxer briefs'
WHERE id = '4abe660d-2eba-4776-ae05-2ad37ba7fe87';

-- 4. Solid red cotton boxer briefs (150 EGP)
UPDATE public.products
SET
  name = 'بوكسر رجالي قطن أحمر سادة',
  category_id = (SELECT id FROM public.categories WHERE slug = 'underwear-boxers' LIMIT 1),
  description = 'بوكسر رجالي أحمر سادة مصنوع من قطن ناعم عالي الجودة بمرونة مريحة وخياطة مسطحة لا تسبب احتكاكاً، مع حزام خصر مطاطي متين للاستخدام اليومي المريح.',
  seo_title = 'بوكسر رجالي قطن أحمر سادة مريح | elloll',
  seo_description = 'اشتري بوكسر رجالي قطن أحمر سادة بخامة ناعمة وخياطة مريحة للاستخدام اليومي بسعر 150 جنيه من elloll، دفع عند الاستلام وشحن لجميع محافظات مصر.',
  seo_keywords = 'بوكسر أحمر سادة, بوكسر رجالي قطن, ملابس داخلية رجالية, بوكسرات قطن مصر, بوكسر يومي مريح, elloll, red cotton boxer briefs'
WHERE id = '2a4b734c-6f3c-4037-a7f2-b8d360d13211';

-- 5. Solid black cotton boxer briefs (150 EGP)
UPDATE public.products
SET
  name = 'بوكسر رجالي قطن أسود سادة',
  category_id = (SELECT id FROM public.categories WHERE slug = 'underwear-boxers' LIMIT 1),
  description = 'بوكسر رجالي أسود كلاسيك سادة من القطن المصري الناعم والليكرا المرنة لتناسب شكل الجسم براحة تامة، مزود بأستك خصر مرن يحافظ على ثباته دون ضغط.',
  seo_title = 'بوكسر رجالي قطن أسود سادة كلاسيك | elloll',
  seo_description = 'تسوق بوكسر رجالي قطن ليكرا أسود سادة مريح وثابت للاستخدام اليومي بسعر 150 جنيه من متجر elloll، توصيل سريع لجميع محافظات مصر ودفع عند الاستلام.',
  seo_keywords = 'بوكسر أسود سادة, بوكسر رجالي قطن أسود, ملابس داخلية رجالي مصر, بوكسر قطن مصري, elloll, black cotton boxer briefs'
WHERE id = '970f9445-e33b-4b05-a187-21078d29d1a3';

-- 6. Olive melange cotton boxer briefs (150 EGP)
UPDATE public.products
SET
  name = 'بوكسر رجالي قطن أخضر زيتي ميلانج',
  category_id = (SELECT id FROM public.categories WHERE slug = 'underwear-boxers' LIMIT 1),
  description = 'بوكسر رجالي باللون الأخضر الزيتي الميلانج بتصميم عملي مريح من القطن الناعم عالي التهوية، يتميز بأستك خصر مطاطي متين وخياطة دقيقة تمنحك حرية حركة طوال اليوم.',
  seo_title = 'بوكسر رجالي قطن أخضر زيتي ميلانج | elloll',
  seo_description = 'اطلب بوكسر رجالي قطن أخضر زيتي ميلانج بخامة ناعمة وتهوية ممتازة بسعر 150 جنيه من elloll، دفع عند الاستلام وشحن سريع لجميع محافظات مصر.',
  seo_keywords = 'بوكسر أخضر زيتي, بوكسر رجالي ميلانج, ملابس داخلية قطن رجالي, بوكسرات رجالي مصر, elloll, olive green cotton boxer briefs'
WHERE id = '4a91a38c-5df8-4b84-a842-9fb07a43276f';

-- Enrich 9 older products with thin descriptions & short SEO titles
UPDATE public.products
SET
  description = 'بلوفر شتوي رجالي مخطط باللونين الأسود والرمادي بتصميم محبوك دافئ وعملي مع ياقة دائرية مريحة، سهل التنسيق مع الجينز أو البنطلونات الكاجوال لإطلالة شتوية عصرية.',
  seo_title = 'بلوفر شتوي رجالي مخطط أسود ورمادي أنيق | elloll'
WHERE id = '5959a798-3332-4118-b3cb-7fd9138df419';

UPDATE public.products
SET
  description = 'سويت شيرت رجالي بياقة دائرية باللون الأوف وايت مع خطوط جانبية أنيقة على الأكمام، مصنوع من قطن ناعم مريح يمنحك إطلالة سبور شيك تناسب الجامعة والخروجات اليومية.',
  seo_title = 'سويت شيرت أوف وايت بخطوط جانبية أنيقة | elloll'
WHERE id = '35ca9e4f-1dc7-4299-95ea-c70f3f66d59f';

UPDATE public.products
SET
  description = 'تيشيرت رجالي بأكمام طويلة مخطط أفقياً باللونين الأبيض والأسود، مصنوع من قطن ناعم مسامي يمنحك راحة طوال اليوم ويسهل تنسيقه مع الجينز أو السويت بانتس.',
  seo_title = 'تيشيرت رجالي مخطط أبيض وأسود بأكمام طويلة | elloll'
WHERE id = '37058af7-ef1c-4d7f-8d9a-d6d68031cefd';

UPDATE public.products
SET
  description = 'هودي أوفرسايز أسود بطبعة شبابية عصرية في الخلف والأمام، مصنوع من القطن المصري الفاخر الثقيل مع قبعة مبطنة وجيب كانغرو عملي لإطلالة ستريت وير دافئة ومميزة.',
  seo_title = 'هودي أوفرسايز أسود قطن مصري بطبعة شبابية | elloll'
WHERE id = 'a7dc8eaa-635f-4964-a7fb-90fd1e473509';

UPDATE public.products
SET
  description = 'سنيكرز رياضي كاجوال منخفض باللونين الأبيض والبيج بتصميم عصري خفيف ونعل مرن ممتص للصدمات، يمنحك راحة فائقة في المشي اليومي والجامعة والخروجات الكاجوال.',
  seo_title = 'سنيكرز رياضي أبيض وبيج كاجوال مريح للمشي | elloll'
WHERE id = '62a7eb87-f45f-4554-8681-11fc5e289597';

UPDATE public.products
SET
  description = 'حذاء كاجوال شبابي بتصميم كلاسيك عملي باللون الأبيض النظيف ونعل مريح متين، يتناسب بسهولة مع البنطلونات الجينز والتشينو للإطلالات اليومية والعمل.',
  seo_title = 'حذاء كاجوال شبابي كلاسيك عملي ومريح | elloll'
WHERE id = '4f7b15d5-14c0-40ad-bb45-7bc23a378b3d';

UPDATE public.products
SET
  description = 'سنيكرز كاجوال يومي خفيف الوزن بنعل مريح وتصميم عصري عملي، مثالي للحركة طوال اليوم والمشاوير السريعة والارتداء مع الإطلالات الرياضية والكاجوال.',
  seo_title = 'سنيكرز كاجوال يومي خفيف ومريح للشباب | elloll'
WHERE id = '83317e23-c5ef-4eb5-914e-2ea8c1fa3d50';

UPDATE public.products
SET
  description = 'سويت شيرت راوند أوفرسايز سادة بقصة عصرية مريحة وياقة دائرية وأساور مضلعة، مصنوع من قطن مصري ناعم يمنحك دفئاً وأناقة بسيطة سهلة التنسيق في كل الأوقات.',
  seo_title = 'سويت شيرت راوند أوفرسايز سادة قطن مريح | elloll'
WHERE id = 'b731b991-4ea9-4ed1-9015-698366101a55';

UPDATE public.products
SET
  description = 'هودي أوفرسايز من القطن المصري الفاخر بتصميم مريح دافئ مع قبعة واسعة وجيب أمامي عملي، مناسب للإطلالات الشتوية والخريفية الكاجوال بكل سهولة.',
  seo_title = 'هودي أوفرسايز قطن مصري فاخر مريح ودافئ | elloll'
WHERE id = '0fcec566-31fb-4b68-be00-f3afa09656d7';
