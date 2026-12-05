-- SmartPreach starter data
-- Seeds the KJV verses used by the app's built-in keyword search.
-- These are content rows, not usage data: displayed_at stays NULL so they do
-- not appear in recent verses or analytics until a user actually displays them.
-- Idempotent: INSERT OR IGNORE keeps existing rows untouched.
-- Usage: turso db shell smartpreach < scripts/turso/seed.sql

INSERT OR IGNORE INTO verses (book, chapter, verse, text, translation, reference) VALUES
  ('Genesis', 1, 1, 'In the beginning God created the heaven and the earth.', 'kjv', 'Genesis 1:1'),
  ('Psalms', 23, 1, 'The LORD is my shepherd; I shall not want.', 'kjv', 'Psalms 23:1'),
  ('Psalms', 46, 1, 'God is our refuge and strength, a very present help in trouble.', 'kjv', 'Psalms 46:1'),
  ('Proverbs', 3, 5, 'Trust in the LORD with all thine heart; and lean not unto thine own understanding.', 'kjv', 'Proverbs 3:5'),
  ('Proverbs', 18, 10, 'The name of the LORD is a strong tower: the righteous runneth into it, and is safe.', 'kjv', 'Proverbs 18:10'),
  ('Isaiah', 40, 31, 'But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.', 'kjv', 'Isaiah 40:31'),
  ('Jeremiah', 29, 11, 'For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end.', 'kjv', 'Jeremiah 29:11'),
  ('Matthew', 6, 9, 'After this manner therefore pray ye: Our Father which art in heaven, Hallowed be thy name.', 'kjv', 'Matthew 6:9'),
  ('Matthew', 11, 28, 'Come unto me, all ye that labour and are heavy laden, and I will give you rest.', 'kjv', 'Matthew 11:28'),
  ('John', 1, 1, 'In the beginning was the Word, and the Word was with God, and the Word was God.', 'kjv', 'John 1:1'),
  ('John', 3, 16, 'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.', 'kjv', 'John 3:16'),
  ('John', 8, 32, 'And ye shall know the truth, and the truth shall make you free.', 'kjv', 'John 8:32'),
  ('John', 14, 27, 'Peace I leave with you, my peace I give unto you: not as the world giveth, give I unto you.', 'kjv', 'John 14:27'),
  ('Romans', 8, 28, 'And we know that all things work together for good to them that love God, to them who are the called according to his purpose.', 'kjv', 'Romans 8:28'),
  ('Romans', 10, 9, 'That if thou shalt confess with thy mouth the Lord Jesus, and shalt believe in thine heart that God hath raised him from the dead, thou shalt be saved.', 'kjv', 'Romans 10:9'),
  ('Romans', 10, 17, 'So faith cometh by hearing, and hearing by the word of God.', 'kjv', 'Romans 10:17'),
  ('Romans', 15, 13, 'Now the God of hope fill you with all joy and peace in believing, that ye may abound in hope, through the power of the Holy Ghost.', 'kjv', 'Romans 15:13'),
  ('1 Corinthians', 13, 4, 'Charity suffereth long, and is kind; charity envieth not; charity vaunteth not itself, is not puffed up.', 'kjv', '1 Corinthians 13:4'),
  ('2 Corinthians', 12, 9, 'And he said unto me, My grace is sufficient for thee: for my strength is made perfect in weakness.', 'kjv', '2 Corinthians 12:9'),
  ('Galatians', 5, 22, 'But the fruit of the Spirit is love, joy, peace, longsuffering, gentleness, goodness, faith,', 'kjv', 'Galatians 5:22'),
  ('Ephesians', 2, 8, 'For by grace are ye saved through faith; and that not of yourselves: it is the gift of God.', 'kjv', 'Ephesians 2:8'),
  ('Philippians', 4, 6, 'Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God.', 'kjv', 'Philippians 4:6'),
  ('Philippians', 4, 7, 'And the peace of God, which passeth all understanding, shall keep your hearts and minds through Christ Jesus.', 'kjv', 'Philippians 4:7'),
  ('Philippians', 4, 13, 'I can do all things through Christ which strengtheneth me.', 'kjv', 'Philippians 4:13'),
  ('2 Timothy', 1, 7, 'For God hath not given us the spirit of fear; but of power, and of love, and of a sound mind.', 'kjv', '2 Timothy 1:7'),
  ('Hebrews', 11, 1, 'Now faith is the substance of things hoped for, the evidence of things not seen.', 'kjv', 'Hebrews 11:1'),
  ('James', 1, 5, 'If any of you lack wisdom, let him ask of God, that giveth to all men liberally, and upbraideth not; and it shall be given him.', 'kjv', 'James 1:5'),
  ('1 John', 4, 8, 'He that loveth not knoweth God; for God is love.', 'kjv', '1 John 4:8');
