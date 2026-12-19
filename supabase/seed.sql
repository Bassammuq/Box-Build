-- BOX BUILD CONSTRUCTION — Seed Data (from official company profile)
-- Run after schema.sql

insert into public.site_settings (
  id, company_name_en, company_name_ar, phone, email,
  address_en, address_ar, website,
  social_instagram, social_twitter, social_linkedin, social_facebook
) values (
  'main',
  'BOX BUILD CONSTRUCTION',
  'شركة إعمار الصندوق للمقاولات',
  '+966 560359975',
  'admin@BoxBuild.info',
  'Riyadh, Kingdom of Saudi Arabia',
  'الرياض، المملكة العربية السعودية',
  'https://www.BoxBuild.info',
  'https://www.instagram.com/BoxBuild_company',
  null,
  null,
  null
) on conflict (id) do update set
  phone = excluded.phone,
  email = excluded.email,
  address_en = excluded.address_en,
  address_ar = excluded.address_ar,
  website = excluded.website,
  social_instagram = excluded.social_instagram,
  updated_at = now();

-- Categories
insert into public.project_categories (id, slug, name_en, name_ar, sort_order) values
  ('11111111-1111-1111-1111-111111111001', 'construction', 'Construction', 'البناء', 1),
  ('11111111-1111-1111-1111-111111111002', 'firefighting', 'Firefighting', 'أنظمة الإطفاء', 2),
  ('11111111-1111-1111-1111-111111111003', 'finishing', 'Finishing & Fit-out', 'التشطيبات والتجهيز', 3),
  ('11111111-1111-1111-1111-111111111004', 'flooring', 'Flooring & Marble', 'الأرضيات والرخام', 4),
  ('11111111-1111-1111-1111-111111111005', 'hvac', 'HVAC & Electromechanical', 'التكييف والكهروميكانيك', 5),
  ('11111111-1111-1111-1111-111111111006', 'facade', 'Facade Works', 'أعمال الواجهات', 6)
on conflict (slug) do nothing;

-- Services
insert into public.services (id, slug, title_en, title_ar, short_description_en, short_description_ar, description_en, description_ar, scope_en, scope_ar, image_url, sort_order, is_published) values
(
  '22222222-2222-2222-2222-222222222001',
  'construction',
  'Construction',
  'البناء',
  'From ground-up construction to renovations and remodeling, with superior craftsmanship and strict quality control.',
  'من البناء الكامل وحتى التجديدات وإعادة البناء، مع براعة فائقة ومراقبة جودة صارمة.',
  'From ground-up construction to renovations and remodeling, our experienced construction team brings projects to life. We handle all aspects of construction, ensuring superior craftsmanship, adherence to timelines, and strict quality control.',
  'من البناء الكامل وحتى التجديدات وإعادة البناء، يقوم فريق البناء ذو الخبرة بإحياء المشاريع. نحن نتعامل مع جميع جوانب البناء، مما يضمن براعة فائقة، والالتزام بالجداول الزمنية، ومراقبة الجودة الصارمة.',
  'General contracting, structural works, renovations, remodeling, and full project delivery with daily quality and safety monitoring.',
  'المقاولات العامة، الأعمال الإنشائية، التجديدات، وإعادة البناء مع مراقبة يومية للجودة والسلامة.',
  '/images/services/construction.jpg',
  1, true
),
(
  '22222222-2222-2222-2222-222222222002',
  'architectural-design',
  'Architectural Design',
  'التصميم المعماري',
  'Innovative and functional designs developed by skilled architects and designers.',
  'تصاميم مبتكرة وعملية يطورها مهندسون معماريون ومصممون مهرة.',
  'Our team of skilled architects and designers combines creativity and technical expertise to develop innovative and functional designs. We work closely with clients to understand their vision and translate it into compelling architectural plans and visualizations.',
  'يجمع فريقنا من المهندسين المعماريين والمصممين المهرة بين الإبداع والخبرة والتقنية لتطوير تصاميم مبتكرة وعملية. نعمل بشكل وثيق مع العملاء لفهم رؤيتهم وترجمتها إلى خطط وتصورات معمارية مقنعة.',
  'Concept design, architectural planning, visualizations, and client collaboration throughout the design process.',
  'التصميم المفاهيمي، التخطيط المعماري، التصورات البصرية، والتعاون مع العميل طوال عملية التصميم.',
  '/images/services/architectural.jpg',
  2, true
),
(
  '22222222-2222-2222-2222-222222222003',
  'interior-design-fit-out',
  'Interior Design & Fit-out',
  'التشطيبات الداخلية والتجهيز',
  'Exceptional spaces that reflect the client brand and enhance user experiences.',
  'مساحات استثنائية تعكس العلامة التجارية للعميل وتعزز تجارب المستخدم.',
  'Our fit-out interior services focus on creating exceptional spaces that reflect the client''s brand and enhance user experiences. We handle all aspects of interior design, including space planning, furniture selection, lighting, finishes, and technology integration. Scope includes restaurant finishing, coffee shops, retail stores, and offices finishing.',
  'تركز خدمات التجهيز الداخلي لدينا على إنشاء مساحات استثنائية تعكس العلامة التجارية للعميل وتعزز تجارب المستخدم. نتعامل مع جميع جوانب التصميم الداخلي، بما في ذلك تخطيط المساحة واختيار الأثاث والإضاءة والتشطيبات وتكامل التكنولوجيا. يشمل النطاق تشطيب المطاعم والمقاهي والمتاجر والمكاتب.',
  'Space planning, furniture selection, lighting, finishes, technology integration, restaurants, coffee shops, retail, and offices.',
  'تخطيط المساحات، اختيار الأثاث، الإضاءة، التشطيبات، تكامل التقنية، المطاعم، المقاهي، المتاجر، والمكاتب.',
  '/images/services/interior.jpg',
  3, true
),
(
  '22222222-2222-2222-2222-222222222004',
  'project-management',
  'Project Management',
  'إدارة المشاريع',
  'Seamless coordination, effective communication, and timely delivery.',
  'تنسيق سلس وتواصل فعال وتسليم في الوقت المناسب.',
  'We take pride in our project management processes, ensuring seamless coordination, effective communication, and timely delivery. Our experienced project managers oversee every aspect of the project, ensuring smooth execution and client satisfaction.',
  'نفتخر بعمليات إدارة المشاريع الفعالة لدينا، مما يضمن التنسيق السلس والتوصيل الفعال والتسليم في الوقت المناسب. يشرف مديرو المشاريع ذوو الخبرة لدينا على كل جانب من جوانب المشروع، مما يضمن التنفيذ السلس ورضا العملاء.',
  'Planning, coordination, schedule control, quality oversight, and client communication from kickoff to handover.',
  'التخطيط والتنسيق والتحكم في الجداول ومراقبة الجودة والتواصل مع العميل من البداية وحتى التسليم.',
  '/images/services/project-management.jpg',
  4, true
),
(
  '22222222-2222-2222-2222-222222222005',
  'electrical-mechanical',
  'Electrical & Mechanical',
  'الكهرباء والميكانيكية',
  'Installation and maintenance of electrical systems, HVAC, plumbing, and essential components.',
  'تركيب وصيانة الأنظمة الكهربائية وأنظمة التدفئة والتهوية وتكييف الهواء والسباكة والمكونات الأساسية.',
  'Our team of electrical and mechanical engineers specializes in the installation and maintenance of electrical systems, HVAC, plumbing, and other essential components. We ensure optimal functionality and energy efficiency for every project. Scope also includes duct works and electromechanical works.',
  'فريقنا من المهندسين الكهربائيين والميكانيكيين متخصصون في تركيب وصيانة الأنظمة الكهربائية، وأنظمة التدفئة والتهوية وتكييف الهواء، والسباكة، والمكونات الأساسية الأخرى. نضمن لكم العمل والأداء الوظيفي وكفاءة الطاقة لكل مشروع. يشمل النطاق أيضاً أعمال مجاري الهواء والأعمال الكهروميكانيكية.',
  'Electrical systems, HVAC, plumbing, duct works, and electromechanical installation and maintenance.',
  'الأنظمة الكهربائية، التكييف، السباكة، مجاري الهواء، والتركيب والصيانة الكهروميكانيكية.',
  '/images/services/electrical.jpg',
  5, true
),
(
  '22222222-2222-2222-2222-222222222006',
  'firefighting-systems',
  'Firefighting Systems',
  'أنظمة مكافحة الحريق',
  'Professional firefighting network installation and fire safety works across major projects.',
  'تركيب شبكات الإطفاء وأعمال السلامة من الحريق باحترافية عبر المشاريع الكبرى.',
  'Box Build provides firefighting system installation as part of its comprehensive general contracting services. The company has delivered firefighting network works on notable projects including schools, financial towers, hotels, and commercial malls across the Kingdom.',
  'توفر شركة إعمار الصندوق تركيب أنظمة مكافحة الحريق ضمن خدمات المقاولات العامة الشاملة. وقد نفذت الشركة أعمال شبكات الإطفاء في مشاريع بارزة تشمل المدارس والأبراج المالية والفنادق والمراكز التجارية في أنحاء المملكة.',
  'Firefighting network design and installation, safety compliance, and related fire protection works.',
  'تصميم وتركيب شبكات الإطفاء، الالتزام بمعايير السلامة، وأعمال الحماية من الحريق ذات الصلة.',
  '/images/services/firefighting.jpg',
  6, true
)
on conflict (slug) do nothing;

-- Projects (from company profile — real projects only)
insert into public.projects (
  id, slug, title_en, title_ar, description_en, description_ar,
  scope_en, scope_ar, location_en, location_ar, completion_year,
  category_id, cover_image_url, is_featured, is_published, sort_order
) values
(
  '33333333-3333-3333-3333-333333333001',
  'king-abdullah-financial-city',
  'King Abdullah Financial City Project',
  'مشروع مدينة الملك عبدالله المالية',
  'Major works delivered at King Abdullah Financial City in Riyadh.',
  'أعمال رئيسية نُفذت في مدينة الملك عبدالله المالية بالرياض.',
  'Reinforcing and concrete pouring works',
  'أعمال تسليح وصب خرسانة',
  'Riyadh', 'الرياض', 2010,
  '11111111-1111-1111-1111-111111111001',
  '/images/projects/banners/king-abdullah-financial-city.jpg', true, true, 1
),
(
  '33333333-3333-3333-3333-333333333002',
  'adwaa-al-hidaya-schools',
  'Adwaa Al-Hidaya Schools Project',
  'مشروع مدارس أضواء الهداية',
  'Firefighting works for Adwaa Al-Hidaya Schools in Riyadh.',
  'أعمال الحريق لمشروع مدارس أضواء الهداية في الرياض.',
  'Firefighting works',
  'أعمال الحريق',
  'Riyadh', 'الرياض', 2012,
  '11111111-1111-1111-1111-111111111002',
  '/images/projects/banners/adwaa-al-hidaya-schools.jpg', false, true, 2
),
(
  '33333333-3333-3333-3333-333333333003',
  'gulf-training-company',
  'Gulf Training Company Project',
  'مشروع شركة الخليج للتدريب',
  'Plastering works for Gulf Training Company in Riyadh.',
  'أعمال لياسة لمشروع شركة الخليج للتدريب في الرياض.',
  'Plastering works',
  'أعمال لياسة',
  'Riyadh', 'الرياض', 2013,
  '11111111-1111-1111-1111-111111111003',
  '/images/projects/banners/gulf-training-company.jpg', false, true, 3
),
(
  '33333333-3333-3333-3333-333333333004',
  'villa-hittin-riyadh',
  'Villa Project in Hittin',
  'مشروع فيلا في حطين',
  'Turnkey finishing for a villa project in Hittin, Riyadh.',
  'تشطيب تسليم مفتاح لمشروع فيلا في حطين، الرياض.',
  'Turnkey finishing',
  'تشطيب تسليم مفتاح',
  'Riyadh, Hittin', 'الرياض، حطين', 2014,
  '11111111-1111-1111-1111-111111111003',
  '/images/projects/banners/villa-hittin-riyadh.jpg', true, true, 4
),
(
  '33333333-3333-3333-3333-333333333005',
  'al-jawf-college-education',
  'College of Education Project for Girls, Al-Jawf University',
  'مشروع كلية التربية للبنات جامعة الجوف',
  'Supply and installation of granite flooring at Al-Jawf University.',
  'توريد وتركيب جرانيت في جامعة الجوف.',
  'Supply and installation flooring (granite)',
  'توريد وتركيب جرانيت',
  'Al-Jawf', 'الجوف', 2014,
  '11111111-1111-1111-1111-111111111004',
  '/images/projects/banners/al-jawf-college-education.jpg', false, true, 5
),
(
  '33333333-3333-3333-3333-333333333006',
  'tabuk-mall',
  'Tabuk Mall Project',
  'مشروع مول تبوك',
  'Supply and installation of granite flooring at Tabuk Mall.',
  'توريد وتركيب جرانيت في مول تبوك.',
  'Supply and installation flooring (granite)',
  'توريد وتركيب جرانيت',
  'Tabuk', 'تبوك', 2015,
  '11111111-1111-1111-1111-111111111004',
  '/images/projects/banners/tabuk-mall.jpg', true, true, 6
),
(
  '33333333-3333-3333-3333-333333333007',
  'hafar-al-batin-mall',
  'Hafar Al-Batin Mall Project',
  'مشروع مول حفر الباطن',
  'Supply and installation of granite flooring at Hafar Al-Batin Mall.',
  'توريد وتركيب جرانيت في مول حفر الباطن.',
  'Supply and installation flooring (granite)',
  'توريد وتركيب جرانيت',
  'Hafar Al-Batin', 'حفر الباطن', 2015,
  '11111111-1111-1111-1111-111111111004',
  '/images/projects/banners/hafar-al-batin-mall.jpg', false, true, 7
),
(
  '33333333-3333-3333-3333-333333333008',
  'haqql-girls-college',
  'Haqql Girls College Project',
  'مشروع كلية البنات بحقل',
  'Supply and installation of granite flooring.',
  'توريد وتركيب جرانيت.',
  'Supply and installation flooring (granite)',
  'توريد وتركيب جرانيت',
  'Hafar Al-Batin', 'حفر الباطن', 2016,
  '11111111-1111-1111-1111-111111111004',
  '/images/projects/banners/haqql-girls-college.jpg', false, true, 8
),
(
  '33333333-3333-3333-3333-333333333009',
  'higher-community-medical',
  'Higher Community Medical Project',
  'مشروع المجتمع الطبي العالي',
  'HVAC works for the Higher Community Medical Project in Riyadh.',
  'أعمال تكييف لمشروع المجتمع الطبي العالي في الرياض.',
  'HVAC works',
  'أعمال تكييف',
  'Riyadh', 'الرياض', 2017,
  '11111111-1111-1111-1111-111111111005',
  '/images/projects/banners/higher-community-medical.jpg', false, true, 9
),
(
  '33333333-3333-3333-3333-333333333010',
  'electricity-company-club-dawadmi',
  'Electricity Company Club Project',
  'مشروع نادي شركة الكهرباء',
  'HVAC works for the Electricity Company Club in Dawadmi.',
  'أعمال تكييف لمشروع نادي شركة الكهرباء في الدوادمي.',
  'HVAC works',
  'أعمال تكييف',
  'Al Dawadmi', 'الدوادمي', 2017,
  '11111111-1111-1111-1111-111111111005',
  '/images/projects/banners/electricity-company-club-dawadmi.jpg', false, true, 10
),
(
  '33333333-3333-3333-3333-333333333011',
  'najran-university',
  'Najran University Project',
  'مشروع جامعة نجران',
  'Supply and installation of marble for 4 colleges at Najran University.',
  'توريد وتركيب رخام لـ 4 كليات في جامعة نجران.',
  'Supply and installation marble for 4 colleges',
  'توريد وتركيب رخام لـ 4 كليات',
  'Najran', 'نجران', 2017,
  '11111111-1111-1111-1111-111111111004',
  '/images/projects/banners/najran-university.jpg', true, true, 11
),
(
  '33333333-3333-3333-3333-333333333012',
  'al-hammadi-hospital',
  'Al Hammadi Hospital Project, Al Nuzha District',
  'مشروع مستشفى الحمادي حي النزهة',
  'Supply and installation of marble at Al Hammadi Hospital.',
  'توريد وتركيب رخام في مستشفى الحمادي.',
  'Supply and installation marble',
  'توريد وتركيب رخام',
  'Riyadh', 'الرياض', 2018,
  '11111111-1111-1111-1111-111111111004',
  '/images/projects/banners/al-hammadi-hospital.jpg', true, true, 12
),
(
  '33333333-3333-3333-3333-333333333013',
  'al-nasr-club-coffee',
  'Al-Nasr Club Coffee Project, Riyadh Season Boulevard',
  'مشروع مقهى نادي النصر، موسم الرياض البوليفارد',
  'Supply and installation of marble for Al-Nasr Club Coffee at Riyadh Season Boulevard.',
  'توريد وتركيب رخام لمشروع مقهى نادي النصر في موسم الرياض البوليفارد.',
  'Supply and installation marble',
  'توريد وتركيب رخام',
  'Riyadh', 'الرياض', 2019,
  '11111111-1111-1111-1111-111111111003',
  '/images/projects/banners/al-nasr-club-coffee.jpg', false, true, 13
),
(
  '33333333-3333-3333-3333-333333333014',
  'al-takhasosi-palace',
  'Al-Takhasosi Palace',
  'قصر التخصصي',
  'Marble finishing and installation works at Al-Takhasosi Palace in Riyadh.',
  'أعمال تشطيب وتركيب الرخام في قصر التخصصي بالرياض.',
  'Marble finishing and installation works',
  'أعمال تشطيب وتركيب الرخام',
  'Riyadh', 'الرياض', 2021,
  '11111111-1111-1111-1111-111111111004',
  '/images/projects/banners/al-takhasosi-palace.jpg', true, true, 14
),
(
  '33333333-3333-3333-3333-333333333015',
  'financial-center-tower-506',
  'Financial Center Project — Tower 506',
  'مشروع المركز المالي — البرج 506',
  'Firefighting network works for Tower 506 at the Financial Center.',
  'أعمال شبكة الإطفاء للبرج 506 في المركز المالي.',
  'Tower 506 Firefighting Network',
  'شبكة الإطفاء البرج 506',
  'Riyadh', 'الرياض', 2021,
  '11111111-1111-1111-1111-111111111002',
  '/images/projects/banners/financial-center-tower-506.jpg', true, true, 15
),
(
  '33333333-3333-3333-3333-333333333016',
  'lareen-suite',
  'Lareen Suite Project',
  'مشروع لارين سويت',
  'Complete restoration and facade installation for Lareen Suite in Riyadh.',
  'ترميم كامل وتركيب واجهة لمشروع لارين سويت في الرياض.',
  'Complete restoration and facade installation',
  'ترميم كامل وتركيب واجهة',
  'Riyadh', 'الرياض', 2022,
  '11111111-1111-1111-1111-111111111006',
  '/images/projects/banners/lareen-suite.jpg', true, true, 16
),
(
  '33333333-3333-3333-3333-333333333017',
  'the-park-mall-taif',
  'The Park Mall Project, Al Hawiyah, Taif',
  'مشروع ذا بارك مول الحوية الطائف',
  'Firefighting network work at The Park Mall in Al Hawiyah, Taif.',
  'أعمال شبكة الإطفاء في مشروع ذا بارك مول بالحوية، الطائف.',
  'Firefighting network work',
  'أعمال شبكة الإطفاء',
  'Al-Taif', 'الطائف', 2022,
  '11111111-1111-1111-1111-111111111002',
  '/images/projects/banners/the-park-mall-taif.jpg', false, true, 17
),
(
  '33333333-3333-3333-3333-333333333018',
  'bank-al-bilad',
  'Bank Al Bilad Project',
  'مشروع بنك البلاد',
  'Facade works, marble installation and decorations for Bank Al Bilad in Riyadh.',
  'أعمال واجهة وتركيب رخام وديكورات رخامية لمشروع بنك البلاد في الرياض.',
  'Facade works, marble installation and decorations',
  'أعمال واجهة وتركيب رخام وديكورات رخامية',
  'Riyadh', 'الرياض', 2022,
  '11111111-1111-1111-1111-111111111006',
  '/images/projects/banners/bank-al-bilad.jpg', true, true, 18
),
(
  '33333333-3333-3333-3333-333333333019',
  'riyadh-banks',
  'Riyadh Banks Project',
  'مشروع بنوك الرياض',
  'Facade, walls and flooring works for the Riyadh Banks Project across Jeddah, Riyadh, and Tabuk.',
  'أعمال الواجهات الخارجية والجدران والأرضيات لمشروع بنوك الرياض في جدة والرياض وتبوك.',
  'Facade, walls and flooring works',
  'أعمال الواجهات الخارجية والجدران والأرضيات',
  'Jeddah / Riyadh / Tabuk', 'جدة / الرياض / تبوك', 2023,
  '11111111-1111-1111-1111-111111111006',
  '/images/projects/banners/riyadh-banks.jpg', true, true, 19
),
(
  '33333333-3333-3333-3333-333333333020',
  'tharawat-holding',
  'Tharawat Holding Company Project',
  'مشروع شركة ثروات القابضة',
  'Finishing works including marble, bathrooms, electricity cabling, IT, and glass.',
  'أعمال تشطيب تشمل مكاتب ورخام ودورات مياه وكهرباء وتقنية المعلومات والزجاج.',
  'Finishing works include marble, bathrooms, electricity cabling, IT and glass',
  'تنفيذ مكاتب ورخام ودورات مياه وكهرباء وتقنية المعلومات والزجاج',
  'Riyadh', 'الرياض', 2023,
  '11111111-1111-1111-1111-111111111003',
  '/images/projects/banners/tharawat-holding.jpg', true, true, 20
),
(
  '33333333-3333-3333-3333-333333333021',
  'ibis-riyadh-hotel',
  'Ibis Riyadh Hotel, Olaya Main Road',
  'فندق إيبيس الرياض طريق العليا العام',
  'Firefighting work at Ibis Riyadh Hotel on Olaya Main Road.',
  'أعمال الإطفاء في فندق إيبيس الرياض بطريق العليا العام.',
  'Firefighting work',
  'أعمال الإطفاء',
  'Riyadh', 'الرياض', 2023,
  '11111111-1111-1111-1111-111111111002',
  '/images/projects/banners/ibis-riyadh-hotel.jpg', false, true, 21
)
on conflict (slug) do nothing;

-- Page content CMS
insert into public.page_content (page_key, section_key, content_en, content_ar) values
(
  'home', 'hero_headline',
  'Building Excellence Across the Kingdom',
  'نبني التميز في أنحاء المملكة'
),
(
  'home', 'hero_subheadline',
  'Box Build Contracting Company delivers comprehensive general contracting services for government and private projects across Saudi Arabia — since 2010.',
  'تقدم شركة إعمار الصندوق للمقاولات خدمات المقاولات العامة الشاملة للمشاريع الحكومية والخاصة في أنحاء المملكة العربية السعودية — منذ عام 2010.'
),
(
  'home', 'about_preview',
  'Box Build Contracting Company is considered one of the distinguished national companies which have followed the vision of His Royal Highness the Crown Prince 2030. The company specializes in providing comprehensive general contracting services and executes large projects such as hospitals, universities, educational centers, entertainment centers, sports centers, and financial centers.',
  'تُعد شركة إعمار الصندوق للمقاولات من الشركات الوطنية المتميزة التي سارت وفق رؤية سمو ولي العهد 2030. وتتخصص الشركة في تقديم خدمات المقاولات العامة الشاملة وتنفيذ المشاريع الكبرى مثل المستشفيات والجامعات والمراكز التعليمية والترفيهية والرياضية والمالية.'
),
(
  'about', 'overview',
  'Box Build Contracting Company is considered one of the distinguished national companies which have followed the vision of His Royal Highness the Crown Prince 2030 and well-thought-out policies since its inception. These policies are based on scientific foundations and realistic solutions which were established by optimal investment in human energies and the pursuit of attracting individuals with scientific and managerial qualifications who actively contributed to achieving that strategy. This is clearly reflected through their significant contribution in supporting government projects and plans aimed at building and developing projects for this country.',
  'تُعد شركة إعمار الصندوق للمقاولات من الشركات الوطنية المتميزة التي سارت وفق رؤية سمو ولي العهد 2030 وسياسات مدروسة منذ تأسيسها. تقوم هذه السياسات على أسس علمية وحلول واقعية من خلال الاستثمار الأمثل في الطاقات البشرية والسعي لاستقطاب الكفاءات العلمية والإدارية التي ساهمت بفعالية في تحقيق تلك الاستراتيجية.'
),
(
  'about', 'history',
  'Since 2010, Box Build has built a growing track record across the Kingdom. The giant projects that it has implemented have achieved significant leaps, reflecting the scale of the large projects that have been accomplished in the past years — from financial cities and universities to hospitals, malls, banks, and hospitality projects.',
  'منذ عام 2010، بنت شركة إعمار الصندوق سجلاً متنامياً عبر المملكة. وقد حققت المشاريع العملاقة التي نفذتها قفزات كبيرة تعكس حجم المشاريع الكبرى المنجزة خلال السنوات الماضية — من المدن المالية والجامعات إلى المستشفيات والمولات والبنوك ومشاريع الضيافة.'
),
(
  'about', 'vision',
  'To continue with a flexible work strategy that seeks to achieve comprehensive leadership in the general contracting sector, maintaining a distinctive footprint in managing and implementing important and major government projects as well as private projects.',
  'مواصلة استراتيجية عمل مرنة تسعى لتحقيق الريادة الشاملة في قطاع المقاولات العامة، والحفاظ على بصمة مميزة في إدارة وتنفيذ المشاريع الحكومية والخاصة المهمة والكبرى.'
),
(
  'about', 'mission',
  'To deliver comprehensive general contracting services with superior craftsmanship, adherence to timelines, strict quality control, and great importance to safety during the execution of works.',
  'تقديم خدمات المقاولات العامة الشاملة ببراعة فائقة والالتزام بالجداول الزمنية ومراقبة الجودة الصارمة وإيلاء أهمية كبيرة للسلامة أثناء تنفيذ الأعمال.'
),
(
  'about', 'values',
  'Quality monitoring, safety commitment, deadline adherence, scientific foundations, investment in qualified human talent, and supporting national development projects aligned with Vision 2030.',
  'مراقبة الجودة، والالتزام بالسلامة، والالتزام بالمواعيد، والأسس العلمية، والاستثمار في الكفاءات البشرية المؤهلة، ودعم مشاريع التنمية الوطنية بما يتوافق مع رؤية 2030.'
),
(
  'about', 'strengths',
  'The company has received numerous letters of appreciation for implementing projects throughout the Kingdom of Saudi Arabia. Works receive direct daily monitoring to ensure quality and productivity. Box Build executes large projects such as hospitals, universities, educational centers, entertainment centers, sports centers, and financial centers.',
  'حصلت الشركة على العديد من خطابات الشكر والتقدير لتنفيذ مشاريع في أنحاء المملكة العربية السعودية. وتخضع الأعمال لمراقبة يومية مباشرة لضمان الجودة والإنتاجية. وتنفذ الشركة مشاريع كبرى مثل المستشفيات والجامعات والمراكز التعليمية والترفيهية والرياضية والمالية.'
)
on conflict (page_key, section_key) do nothing;
