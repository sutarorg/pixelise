-- 013_seed.sql
-- Seed 10 avatar categories, 50 protected creators (IND_CREATOR_001..050,
-- 5 per category), 4 fixed credit packs, and 5 testimonials.
-- Runs as a single atomic DO block so Supabase SQL Editor never splits statements.
-- Idempotent: re-running is a no-op.

do $$
begin
  if to_regclass('public.avatar_categories') is null
    or to_regclass('public.creator_avatars') is null
    or to_regclass('public.credit_packs') is null
    or to_regclass('public.testimonials') is null then
    raise exception 'Required seed tables do not exist yet. Run migrations 001 through 012 first.';
  end if;

  -- 10 categories
  insert into public.avatar_categories (slug, label, sort_order)
  values
    ('beauty-skincare', 'Beauty & Skincare', 1),
    ('fashion-lifestyle', 'Fashion & Lifestyle', 2),
    ('technology-gadgets', 'Technology & Gadgets', 3),
    ('fitness-wellness', 'Fitness & Wellness', 4),
    ('food-beverages', 'Food & Beverages', 5),
    ('home-kitchen', 'Home & Kitchen', 6),
    ('parenting-family', 'Parenting & Family', 7),
    ('education-career', 'Education & Career', 8),
    ('travel-experiences', 'Travel & Experiences', 9),
    ('general-shopping', 'General Products & Shopping', 10)
  on conflict (slug) do nothing;

  -- 50 creators (5 per category), codes IND_CREATOR_001..050
  insert into public.creator_avatars (
    code, name, category_id, category_slug, description, visual_description,
    setting, presentation, age_appearance, tested_languages, sort_order,
    is_default, asset_health
  )
  select
    v.code,
    v.name,
    c.id,
    v.category_slug,
    v.description,
    v.visual_description,
    v.setting,
    v.presentation,
    v.age_appearance,
    '{}'::text[],
    v.sort_order,
    v.is_default,
    v.asset_health
  from (
    values
      ('IND_CREATOR_001', 'Ananya', 'beauty-skincare', 'Warm, reassuring skincare explainer', 'Tamil woman with warm medium-brown skin, oval face, long straight black hair tied in a low bun, soft dewy skin', 'Sunlit bathroom vanity with plants', 'feminine', 26, 0, true, 'portrait_pending'),
      ('IND_CREATOR_002', 'Meher', 'beauty-skincare', 'Playful and upbeat makeup tester', 'Punjabi woman with wheatish skin, heart-shaped face, shoulder-length wavy dark-brown hair', 'Bedroom vanity with ring light glow', 'feminine', 29, 0, true, 'portrait_pending'),
      ('IND_CREATOR_003', 'Riya', 'beauty-skincare', 'Candid, quick-talking first-impressions reviewer', 'Bengali woman with deep dusky skin, round face, voluminous curly black hair', 'Cosy bedroom mirror corner', 'feminine', 23, 0, true, 'portrait_pending'),
      ('IND_CREATOR_004', 'Tanvi', 'beauty-skincare', 'Calm, practical routine builder', 'Marathi woman with medium-brown skin, square jaw, short black bob, light freckles', 'Bright minimal bathroom', 'feminine', 34, 0, true, 'portrait_pending'),
      ('IND_CREATOR_005', 'Aditya', 'beauty-skincare', 'Friendly grooming and skincare guide', 'North Indian man with light-brown skin, angular face, short textured black hair, groomed beard', 'Clean bathroom with wooden shelf', 'masculine', 28, 0, true, 'portrait_pending'),
      ('IND_CREATOR_006', 'Ishita', 'fashion-lifestyle', 'Confident outfit-styling storyteller', 'Gujarati woman with fair-wheatish skin, high cheekbones, long layered brown-black hair', 'Bright apartment with full-length mirror', 'feminine', 25, 0, true, 'portrait_pending'),
      ('IND_CREATOR_007', 'Arjun', 'fashion-lifestyle', 'Laid-back streetwear curator', 'Delhi man with medium-brown skin, oval face, curly medium-length hair, light stubble', 'Urban balcony with soft evening light', 'masculine', 30, 0, true, 'portrait_pending'),
      ('IND_CREATOR_008', 'Lavanya', 'fashion-lifestyle', 'Elegant handloom and ethnic-wear lover', 'Telugu woman with deep brown skin, long face, thick braided black hair', 'Living room with brass decor and window light', 'feminine', 31, 0, true, 'portrait_pending'),
      ('IND_CREATOR_009', 'Nikhil', 'fashion-lifestyle', 'Energetic smart-casual try-on host', 'Mumbai man with wheatish skin, round face, short side-parted black hair, clean-shaven', 'Bedroom with wardrobe and soft daylight', 'masculine', 24, 0, true, 'portrait_pending'),
      ('IND_CREATOR_010', 'Noor', 'fashion-lifestyle', 'Soft-spoken ethnic-fusion stylist', 'Kashmiri woman with fair skin, light-hazel eyes, long straight chestnut-brown hair', 'Café-style corner with warm lamps', 'feminine', 28, 0, true, 'portrait_pending'),
      ('IND_CREATOR_011', 'Vikram', 'technology-gadgets', 'Thorough, no-nonsense gadget reviewer', 'Kannadiga man with medium-brown skin, rectangular face, short neat hair, glasses', 'Desk setup with monitor and soft RGB backlight', 'masculine', 32, 0, true, 'portrait_pending'),
      ('IND_CREATOR_012', 'Pooja', 'technology-gadgets', 'Curious unboxing enthusiast', 'Hyderabadi woman with wheatish skin, oval face, long straight black hair in a claw clip', 'Tidy desk with plants and laptop', 'feminine', 27, 0, true, 'portrait_pending'),
      ('IND_CREATOR_013', 'Siddharth', 'technology-gadgets', 'Excitable gaming-accessory tester', 'Pune man with light-brown skin, slim face, messy wavy hair', 'Gaming room with ambient purple light', 'masculine', 23, 0, true, 'portrait_pending'),
      ('IND_CREATOR_014', 'Divya', 'technology-gadgets', 'Measured productivity-tech explainer', 'Tamil woman with deep brown skin, heart-shaped face, low ponytail, subtle kajal', 'Home office with bookshelf', 'feminine', 35, 0, true, 'portrait_pending'),
      ('IND_CREATOR_015', 'Imran', 'technology-gadgets', 'Witty smartphone and audio reviewer', 'Lucknow man with fair-wheatish skin, strong jaw, short wavy hair, trimmed beard', 'Living room desk with warm lamp', 'masculine', 29, 0, true, 'portrait_pending'),
      ('IND_CREATOR_016', 'Karan', 'fitness-wellness', 'Motivating strength-training coach', 'Punjabi man with wheatish skin, broad face, short fade haircut, athletic build', 'Home gym with dumbbells', 'masculine', 27, 0, true, 'portrait_pending'),
      ('IND_CREATOR_017', 'Aditi', 'fitness-wellness', 'Grounded yoga and mobility teacher', 'Uttarakhand woman with light-brown skin, oval face, hair in top knot', 'Airy room with yoga mat and plants', 'feminine', 30, 0, true, 'portrait_pending'),
      ('IND_CREATOR_018', 'Naveen', 'fitness-wellness', 'Steady endurance runner', 'Malayali man with deep brown skin, lean face, short greying hair, moustache', 'Early-morning terrace with city view', 'masculine', 38, 0, true, 'portrait_pending'),
      ('IND_CREATOR_019', 'Simran', 'fitness-wellness', 'Bubbly pilates and nutrition sharer', 'Delhi woman with fair skin, round face, high ponytail', 'Bright studio-style living room', 'feminine', 25, 0, true, 'portrait_pending'),
      ('IND_CREATOR_020', 'Farhan', 'fitness-wellness', 'Thoughtful wellness and sleep advocate', 'Hyderabadi man with medium-brown skin, oval face, short curly hair, neat beard', 'Calm bedroom with morning light', 'masculine', 33, 0, true, 'portrait_pending'),
      ('IND_CREATOR_021', 'Diya', 'food-beverages', 'Joyful home-cook taster', 'Bengali woman with medium-brown skin, round face, long braid', 'Warm home kitchen with spice jars', 'feminine', 26, 0, true, 'portrait_pending'),
      ('IND_CREATOR_022', 'Manpreet', 'food-beverages', 'Hearty food enthusiast', 'Sikh man with wheatish skin, full beard, navy turban', 'Family dining table with daylight', 'masculine', 36, 0, true, 'portrait_pending'),
      ('IND_CREATOR_023', 'Shruti', 'food-beverages', 'Precise filter-coffee and beverage reviewer', 'Kannadiga woman with deep brown skin, oval face, hair in a neat bun', 'Traditional kitchen counter with brass', 'feminine', 29, 0, true, 'portrait_pending'),
      ('IND_CREATOR_024', 'Aniket', 'food-beverages', 'Fun snack and street-food tester', 'Goan man with medium-brown skin, square face, short curly hair', 'Breezy veranda with tiled floor', 'masculine', 31, 0, true, 'portrait_pending'),
      ('IND_CREATOR_025', 'Fatima', 'food-beverages', 'Gentle baking and dessert creator', 'Hyderabadi woman with wheatish skin, soft oval face, pastel hijab', 'Bright kitchen with oven and trays', 'feminine', 34, 0, true, 'portrait_pending'),
      ('IND_CREATOR_026', 'Neha', 'home-kitchen', 'Stylish small-space home decorator', 'Mumbai woman with light-brown skin, oval face, shoulder-length layered hair', 'Compact apartment living room', 'feminine', 32, 0, true, 'portrait_pending'),
      ('IND_CREATOR_027', 'Rajat', 'home-kitchen', 'Practical kitchen-appliance tester', 'Rajasthani man with wheatish skin, rectangular face, short hair, moustache', 'Modern modular kitchen', 'masculine', 37, 0, true, 'portrait_pending'),
      ('IND_CREATOR_028', 'Kavya', 'home-kitchen', 'Cheerful plants and home-care sharer', 'Kannadiga woman with medium-brown skin, round face, two braids', 'Balcony garden with potted plants', 'feminine', 28, 0, true, 'portrait_pending'),
      ('IND_CREATOR_029', 'Suresh', 'home-kitchen', 'Reliable home-tools and DIY guide', 'Tamil man with deep brown skin, broad face, short greying hair, glasses', 'Utility room with neat shelves', 'masculine', 41, 0, true, 'portrait_pending'),
      ('IND_CREATOR_030', 'Pallavi', 'home-kitchen', 'Organised storage and cleaning expert', 'Maharashtrian woman with wheatish skin, oval face, hair in a claw clip', 'Organised pantry shelves', 'feminine', 39, 0, true, 'portrait_pending'),
      ('IND_CREATOR_031', 'Ritu', 'parenting-family', 'Honest, warm parent-product reviewer', 'North Indian woman with wheatish skin, round face, shoulder-length hair', 'Family living room with toys neatly in background, no children', 'feminine', 33, 0, true, 'portrait_pending'),
      ('IND_CREATOR_032', 'Gaurav', 'parenting-family', 'Easygoing hands-on dad', 'Madhya Pradesh man with medium-brown skin, oval face, short hair, light beard', 'Home living room sofa', 'masculine', 36, 0, true, 'portrait_pending'),
      ('IND_CREATOR_033', 'Swati', 'parenting-family', 'Organised new-parent planner', 'Odia woman with medium-brown skin, heart-shaped face, hair in messy bun', 'Bright nursery-style room, no children present', 'feminine', 30, 0, true, 'portrait_pending'),
      ('IND_CREATOR_034', 'Harish', 'parenting-family', 'Calm family-finance and household reviewer', 'Telugu man with deep brown skin, square face, neatly combed hair, glasses', 'Dining table with laptop and notebook', 'masculine', 42, 0, true, 'portrait_pending'),
      ('IND_CREATOR_035', 'Megha', 'parenting-family', 'Practical family-wellness sharer', 'Assamese woman with light skin, oval face, long straight hair', 'Kitchen-dining area with morning light', 'feminine', 38, 0, true, 'portrait_pending'),
      ('IND_CREATOR_036', 'Aisha', 'education-career', 'Focused exam-prep and study-tools sharer', 'Lucknowi woman with wheatish skin, oval face, hair in low ponytail, glasses', 'Study desk with books and lamp', 'feminine', 24, 0, true, 'portrait_pending'),
      ('IND_CREATOR_037', 'Prateek', 'education-career', 'Clear, encouraging career coach', 'Delhi man with light-brown skin, rectangular face, short neat hair', 'Home office with whiteboard', 'masculine', 29, 0, true, 'portrait_pending'),
      ('IND_CREATOR_038', 'Sunita', 'education-career', 'Patient senior teacher and learning-app reviewer', 'Rajasthani woman with medium-brown skin, round face, greying hair in bun', 'Bookshelf-lined study', 'feminine', 45, 0, true, 'portrait_pending'),
      ('IND_CREATOR_039', 'Yash', 'education-career', 'Relatable college student and course reviewer', 'Gujarati man with wheatish skin, slim face, short spiky hair', 'Hostel-style room with desk', 'masculine', 22, 0, true, 'portrait_pending'),
      ('IND_CREATOR_040', 'Rhea', 'education-career', 'Polished HR and workplace-skills mentor', 'Goan woman with medium-brown skin, oval face, shoulder-length wavy hair', 'Bright co-working space', 'feminine', 31, 0, true, 'portrait_pending'),
      ('IND_CREATOR_041', 'Tara', 'travel-experiences', 'Adventurous mountain backpacker', 'Himachali woman with fair skin, rosy cheeks, long straight hair', 'Wooden homestay window with mountain light', 'feminine', 27, 0, true, 'portrait_pending'),
      ('IND_CREATOR_042', 'Dev', 'travel-experiences', 'Calm road-trip and gear reviewer', 'Punjabi man with wheatish skin, square face, short hair, full beard', 'Roadside viewpoint with hills', 'masculine', 30, 0, true, 'portrait_pending'),
      ('IND_CREATOR_043', 'Maya', 'travel-experiences', 'Gentle slow-travel storyteller', 'Malayali woman with deep brown skin, oval face, curly hair', 'Backwater houseboat deck', 'feminine', 34, 0, true, 'portrait_pending'),
      ('IND_CREATOR_044', 'Arnav', 'travel-experiences', 'Upbeat budget-travel hacker', 'Rajasthani man with light-brown skin, slim face, wavy hair', 'Heritage haveli courtyard', 'masculine', 26, 0, true, 'portrait_pending'),
      ('IND_CREATOR_045', 'Leela', 'travel-experiences', 'Curious heritage and food-trail traveller', 'Karnataka woman with medium-brown skin, round face, hair in loose braid', 'Old-city street café', 'feminine', 40, 0, true, 'portrait_pending'),
      ('IND_CREATOR_046', 'Sameer', 'general-shopping', 'Trustworthy everyday-essentials reviewer', 'Mumbai man with wheatish skin, oval face, short hair, stubble', 'Living room with neutral tones', 'masculine', 35, 0, true, 'portrait_pending'),
      ('IND_CREATOR_047', 'Jaya', 'general-shopping', 'Bright, value-focused shopping guide', 'Tamil woman with deep brown skin, heart-shaped face, long wavy hair', 'Bedroom with shopping parcels', 'feminine', 29, 0, true, 'portrait_pending'),
      ('IND_CREATOR_048', 'Omkar', 'general-shopping', 'Straight-talking deal and gadget-accessory tester', 'Marathi man with medium-brown skin, round face, short hair, moustache', 'Home desk with parcels', 'masculine', 33, 0, true, 'portrait_pending'),
      ('IND_CREATOR_049', 'Bhavna', 'general-shopping', 'Thoughtful household-shopping planner', 'Gujarati woman with fair-wheatish skin, oval face, hair in side braid', 'Bright living room', 'feminine', 37, 0, true, 'portrait_pending'),
      ('IND_CREATOR_050', 'Tenzin', 'general-shopping', 'Easygoing lifestyle-product reviewer', 'Sikkimese man with light skin, monolid eyes, straight black hair, clean-shaven', 'Wooden-panelled room with plants', 'masculine', 28, 0, true, 'portrait_pending')
  ) as v(
    code, name, category_slug, description, visual_description,
    setting, presentation, age_appearance, sort_order, is_default, asset_health
  ),
  public.avatar_categories c
  where c.slug = v.category_slug
  on conflict (code) do nothing;

  -- 4 fixed credit packs (one-time, exact pricing)
  insert into public.credit_packs (
    code, name, credits, amount_cents, currency, dodo_product_id, dodo_price_id, active, sort_order
  )
  values
    ('MINI', 'Mini', 2, 49900, 'INR', 'prod_mini', 'price_mini', true, 1),
    ('CREATOR', 'Creator', 5, 99900, 'INR', 'prod_creator', 'price_creator', true, 2),
    ('GROWTH', 'Growth', 12, 199900, 'INR', 'prod_growth', 'price_growth', true, 3),
    ('AGENCY', 'Agency', 32, 499900, 'INR', 'prod_agency', 'price_agency', true, 4)
  on conflict (code) do nothing;

  -- 5 testimonials (seeded pending consent verification)
  insert into public.testimonials (
    name, role, quote, rating, status, consent_reference, approved_quote, sort_order
  )
  select
    v.name,
    v.role,
    v.quote,
    v.rating,
    v.status,
    v.consent_reference,
    v.approved_quote,
    v.sort_order
  from (
    values
      ('Tejassutar Business', 'Founder', 'Pixelise turned our product understanding into a ready-to-film vertical ad script in minutes.', 5, 'pending', 'seed:1', 'Pixelise turned our product understanding into a ready-to-film vertical ad script in minutes.', 1),
      ('Maya Rao', 'Small business owner', 'The one credit per finished video made testing affordable. No wasted spend on bad drafts.', 5, 'pending', 'seed:2', 'The one credit per finished video made testing affordable. No wasted spend on bad drafts.', 2),
      ('Deepak Verma', 'E-commerce seller', 'We went from product ideas to polished short-form ads without hiring a video team.', 5, 'pending', 'seed:3', 'We went from product ideas to polished short-form ads without hiring a video team.', 3),
      ('Ananya Iyer', 'Marketing freelancer', 'The script-first flow means every video is on-brand and on-brief. Clients loved it.', 5, 'pending', 'seed:4', 'The script-first flow means every video is on-brand and on-brief. Clients loved it.', 4),
      ('Rohan Patel', 'Agency lead', 'Scaling creator-led ads for five clients is finally practical and traceable.', 5, 'pending', 'seed:5', 'Scaling creator-led ads for five clients is finally practical and traceable.', 5)
  ) as v(name, role, quote, rating, status, consent_reference, approved_quote, sort_order)
  where not exists (
    select 1 from public.testimonials t where t.consent_reference = v.consent_reference
  );
end
$$;
