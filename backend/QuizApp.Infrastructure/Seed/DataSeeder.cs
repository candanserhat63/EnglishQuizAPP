using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using QuizApp.Core.Entities;
using QuizApp.Core.Enums;
using QuizApp.Infrastructure.Data;

namespace QuizApp.Infrastructure.Seed;

/// <summary>
/// Seeds the 3-level topic list and the 40-question dummy pool
/// (Level 1: 15, Level 2: 15, Level 3: 10) when the Questions table is empty.
/// </summary>
public static class DataSeeder
{
    private const DifficultyLevel L1 = DifficultyLevel.Beginner;
    private const DifficultyLevel L2 = DifficultyLevel.Intermediate;
    private const DifficultyLevel L3 = DifficultyLevel.Advanced;

    private sealed record SeedTopic(DifficultyLevel Level, string Name, string Description);

    private sealed record SeedQuestion(
        DifficultyLevel Level,
        string TopicName,
        string QuestionText,
        string OptionA,
        string OptionB,
        string OptionC,
        string OptionD,
        string CorrectOption,
        string TurkishExplanation);

    private static readonly SeedTopic[] Topics =
    {
        // Level 1 - Beginner
        new(L1, "Verb To Be", "am / is / are kullanımı, olumlu, olumsuz ve soru cümleleri."),
        new(L1, "Simple Present Tense", "Geniş zaman: alışkanlıklar, rutinler ve genel gerçekler."),
        new(L1, "Articles (A/An/The)", "Belirsiz ve belirli tanımlıklar."),
        new(L1, "Pronouns", "Özne, nesne ve iyelik zamirleri."),
        new(L1, "Daily Vocabulary", "Günlük hayatta en sık kullanılan temel kelimeler."),

        // Level 2 - Intermediate
        new(L2, "Simple Past Tense", "Geçmişte başlayıp bitmiş olaylar, düzenli ve düzensiz fiiller."),
        new(L2, "Present Perfect Tense", "Deneyimler, yeni bitmiş eylemler, for / since / yet / already."),
        new(L2, "Comparatives & Superlatives", "Sıfatlarda karşılaştırma ve üstünlük dereceleri."),
        new(L2, "Modals (Can/Must/Should)", "Yetenek, zorunluluk ve tavsiye bildiren yardımcı fiiller."),
        new(L2, "Work & Travel Vocabulary", "İş hayatı ve seyahatte kullanılan kelimeler."),

        // Level 3 - Advanced
        new(L3, "Conditionals (Type 2 & 3)", "Hayali şimdiki durumlar ve geçmişteki gerçekleşmemiş koşullar."),
        new(L3, "Passive Voice", "Edilgen yapı: farklı zamanlarda be + V3."),
        new(L3, "Relative Clauses", "who / which / whose / where ile sıfat cümlecikleri."),
        new(L3, "Academic & Idiomatic Expressions", "Akademik kelimeler ve sık kullanılan deyimler."),
    };

    private static readonly SeedQuestion[] Questions =
    {
        // ───────────── LEVEL 1: BEGINNER (15) ─────────────
        new(L1, "Verb To Be", "I ___ a student.",
            "am", "is", "are", "be", "A",
            "'I' öznesi ile 'to be' fiilinin yalnızca 'am' hali kullanılır: I am a student."),
        new(L1, "Verb To Be", "They ___ from Turkey.",
            "is", "am", "are", "be", "C",
            "'They' çoğul bir öznedir; çoğul öznelerle (we / you / they) 'are' kullanılır."),
        new(L1, "Verb To Be", "___ your brother at home now?",
            "Are", "Is", "Am", "Be", "B",
            "Soru cümlelerinde 'to be' fiili başa gelir. 'Your brother' tekil (he) olduğu için 'Is' kullanılır."),

        new(L1, "Simple Present Tense", "She ___ to school every morning.",
            "go", "goes", "going", "went", "B",
            "'She' tekil özne olduğu için geniş zamanda (Simple Present) fiilin sonuna '-es' takısı gelir."),
        new(L1, "Simple Present Tense", "We ___ coffee in the evening.",
            "don't drink", "doesn't drink", "not drink", "aren't drink", "A",
            "'We' çoğul öznedir; geniş zamanın olumsuzunda 'don't + fiilin yalın hali' kullanılır. 'Doesn't' yalnızca he / she / it ile gelir."),
        new(L1, "Simple Present Tense", "___ he play football on Sundays?",
            "Do", "Is", "Does", "Are", "C",
            "Geniş zamanda he / she / it ile soru 'Does' ile kurulur ve ana fiil yalın kalır: Does he play...?"),

        new(L1, "Articles (A/An/The)", "I saw ___ elephant at the zoo.",
            "a", "the", "an", "-", "C",
            "'Elephant' ünlü bir sesle (/e/) başladığı için belirsiz tanımlık olarak 'an' kullanılır."),
        new(L1, "Articles (A/An/The)", "She is ___ university student.",
            "an", "the", "-", "a", "D",
            "'University' ünlü harfle yazılsa da /ju:/ (yu) sesiyle, yani ünsüz bir sesle başlar. Bu yüzden 'a' kullanılır."),
        new(L1, "Articles (A/An/The)", "___ sun rises in the east.",
            "A", "An", "The", "-", "C",
            "Dünyada tek olan ve herkesçe bilinen varlıklardan (the sun, the moon, the world) önce 'the' kullanılır."),

        new(L1, "Pronouns", "This book is ___. I bought it yesterday.",
            "me", "mine", "my", "I", "B",
            "İsimden sonra tek başına kullanılan iyelik zamiri 'mine' (benimki) gelir. 'My' ise mutlaka bir isimden önce gelir (my book)."),
        new(L1, "Pronouns", "Can you help ___? We are lost.",
            "we", "our", "ours", "us", "D",
            "Fiilden (help) sonra nesne zamiri kullanılır. 'We' öznesinin nesne hali 'us'tır."),
        new(L1, "Pronouns", "Look at that cat! ___ tail is very long.",
            "It's", "Its", "Their", "His", "B",
            "'Its' hayvan ve nesneler için iyelik sıfatıdır (onun). 'It's' ise 'It is' kısaltmasıdır, burada kullanılamaz."),

        new(L1, "Daily Vocabulary", "I'm hungry. Let's have ___.",
            "breakfast", "a bath", "a nap", "the bus", "A",
            "'Hungry' (aç) dendiği için yemekle ilgili bir kelime gerekir: 'breakfast' (kahvaltı)."),
        new(L1, "Daily Vocabulary", "The opposite of 'cheap' is ___.",
            "easy", "small", "new", "expensive", "D",
            "'Cheap' ucuz demektir; zıt anlamlısı 'expensive' (pahalı) kelimesidir."),
        new(L1, "Daily Vocabulary", "We buy fresh bread from the ___.",
            "bakery", "library", "pharmacy", "bank", "A",
            "Ekmek fırından alınır: 'bakery' (fırın). Library = kütüphane, pharmacy = eczane, bank = banka."),

        // ───────────── LEVEL 2: INTERMEDIATE (15) ─────────────
        new(L2, "Simple Past Tense", "Yesterday I ___ my grandmother.",
            "visit", "visited", "have visited", "visiting", "B",
            "'Yesterday' geçmişte bitmiş belirli bir zamanı gösterir; Simple Past kullanılır. Düzenli fiil: visit + -ed = visited."),
        new(L2, "Simple Past Tense", "She ___ to Paris last summer.",
            "goes", "has gone", "went", "was go", "C",
            "'Last summer' belirli bir geçmiş zamandır. 'Go' düzensiz bir fiildir ve geçmiş hali (V2) 'went'tir."),
        new(L2, "Simple Past Tense", "___ you see the match last night?",
            "Did", "Do", "Were", "Have", "A",
            "Simple Past soru cümleleri 'Did + özne + fiilin yalın hali' şeklinde kurulur."),

        new(L2, "Present Perfect Tense", "I have never ___ sushi.",
            "eat", "ate", "eaten", "eating", "C",
            "'Never' ile hayat boyu deneyim anlatılır: Present Perfect = have / has + V3. 'Eat' fiilinin V3 hali 'eaten'dır."),
        new(L2, "Present Perfect Tense", "She has lived in Ankara ___ 2015.",
            "for", "since", "ago", "during", "B",
            "Eylemin başlangıç noktası (2015) belirtildiğinde 'since' kullanılır. 'For' ise süre bildirir (for ten years)."),
        new(L2, "Present Perfect Tense", "We ___ the project yet.",
            "didn't finish", "don't finish", "haven't finished", "hasn't finished", "C",
            "'Yet' olumsuz Present Perfect cümlelerinde kullanılır. 'We' öznesiyle 'haven't + V3' gelir."),

        new(L2, "Comparatives & Superlatives", "This bag is ___ than that one.",
            "heavy", "heavier", "heaviest", "more heavy", "B",
            "'Than' karşılaştırma gerektirir. '-y' ile biten iki heceli sıfatlarda y düşer, '-ier' eklenir: heavy → heavier."),
        new(L2, "Comparatives & Superlatives", "Mount Everest is ___ mountain in the world.",
            "the highest", "higher", "the higher", "most high", "A",
            "'In the world' ile grubun en üstünü anlatılır: Superlative = the + sıfat + -est → the highest."),
        new(L2, "Comparatives & Superlatives", "This exam was ___ than the last one.",
            "difficulter", "most difficult", "the more difficult", "more difficult", "D",
            "Üç ve daha fazla heceli sıfatlarda karşılaştırma 'more + sıfat' ile yapılır: more difficult than."),

        new(L2, "Modals (Can/Must/Should)", "You ___ wear a seatbelt. It's the law.",
            "can", "might", "must", "could", "C",
            "Kanun veya kuraldan doğan güçlü zorunluluk 'must' ile ifade edilir."),
        new(L2, "Modals (Can/Must/Should)", "You look tired. You ___ go to bed early.",
            "should", "mustn't", "can't", "would", "A",
            "Tavsiye vermek için 'should' kullanılır: 'Erken yatmalısın.'"),
        new(L2, "Modals (Can/Must/Should)", "\"___ you speak French?\" \"Yes, a little.\"",
            "Must", "Can", "Should", "Would", "B",
            "Yetenek sorulurken 'Can' kullanılır: 'Fransızca konuşabiliyor musun?'"),

        new(L2, "Work & Travel Vocabulary", "Before getting on the plane, you must show your ___.",
            "receipt", "menu", "salary", "boarding pass", "D",
            "Uçağa binmeden önce gösterilen belge 'boarding pass' (biniş kartı)'tır. Receipt = fiş, salary = maaş."),
        new(L2, "Work & Travel Vocabulary", "I sent my CV to apply for the ___.",
            "position", "ticket", "luggage", "passport", "A",
            "İş başvurusu bir pozisyon için yapılır: 'apply for a position' (bir pozisyona başvurmak)."),
        new(L2, "Work & Travel Vocabulary", "Our flight was ___ because of the storm, so we waited for three hours.",
            "booked", "delayed", "checked in", "landed", "B",
            "Fırtına yüzünden üç saat beklendiği için uçuş 'delayed' (rötarlı / ertelenmiş) olmuştur."),

        // ───────────── LEVEL 3: ADVANCED (10) ─────────────
        new(L3, "Conditionals (Type 2 & 3)", "If I ___ rich, I would travel around the world.",
            "am", "were", "had been", "will be", "B",
            "Type 2 (şimdiki zamanda hayali durum): If + Simple Past, would + V1. Resmi kullanımda tüm öznelerle 'were' tercih edilir."),
        new(L3, "Conditionals (Type 2 & 3)", "If she had studied harder, she ___ the exam.",
            "would pass", "will pass", "would have passed", "passed", "C",
            "Type 3 (geçmişte gerçekleşmemiş durum): If + had + V3, would have + V3. 'Daha çok çalışsaydı sınavı geçerdi.'"),
        new(L3, "Conditionals (Type 2 & 3)", "I wouldn't have missed the bus if I ___ home earlier.",
            "had left", "left", "would leave", "have left", "A",
            "Ana cümle 'would have + V3' olduğu için Type 3'tür; 'if' tarafında Past Perfect (had + V3) gelir."),

        new(L3, "Passive Voice", "The Mona Lisa ___ by Leonardo da Vinci.",
            "painted", "was painted", "has painting", "is painting", "B",
            "Tablo kendisi resmetmez, resmedilmiştir; geçmişte olduğu için Simple Past Passive kullanılır: was / were + V3."),
        new(L3, "Passive Voice", "English ___ in many countries around the world.",
            "speaks", "is speaking", "is spoken", "spoke", "C",
            "Genel bir gerçeği edilgen anlatırken Simple Present Passive kullanılır: am / is / are + V3 → is spoken."),
        new(L3, "Passive Voice", "The new bridge ___ next year.",
            "will be built", "will build", "is built", "builds", "A",
            "'Next year' gelecek zamanı gösterir ve köprü inşa edilecektir (edilgen): will be + V3 → will be built."),

        new(L3, "Relative Clauses", "The woman ___ lives next door is a doctor.",
            "which", "whose", "who", "where", "C",
            "İnsanlardan bahseden ve özne görevindeki sıfat cümleciklerinde 'who' kullanılır. 'Which' nesneler içindir."),
        new(L3, "Relative Clauses", "This is the house ___ I was born.",
            "which", "who", "whom", "where", "D",
            "Bir yeri niteleyen ve cümlecikte 'orada' anlamı taşıyan durumlarda 'where' kullanılır (= in which)."),

        new(L3, "Academic & Idiomatic Expressions", "\"Don't worry, the test was a piece of cake.\" This means the test was ___.",
            "delicious", "expensive", "very easy", "boring", "C",
            "'A piece of cake' deyimi 'çok kolay, çocuk oyuncağı' anlamına gelir."),
        new(L3, "Academic & Idiomatic Expressions", "The results of the study were ___; therefore, further research is needed.",
            "definite", "inconclusive", "satisfied", "generous", "B",
            "'Inconclusive' kesin bir sonuca ulaşılamamış demektir. 'Bu yüzden daha fazla araştırma gerekiyor' ifadesi bu anlamla uyumludur."),
    };

    public static async Task SeedAsync(QuizDbContext db, ILogger logger, CancellationToken ct = default)
    {
        if (!await db.Topics.AnyAsync(ct))
        {
            db.Topics.AddRange(Topics.Select(t => new Topic
            {
                Name = t.Name,
                Level = t.Level,
                Description = t.Description
            }));
            await db.SaveChangesAsync(ct);
            logger.LogInformation("Seeded {Count} topics.", Topics.Length);
        }

        if (await db.Questions.AnyAsync(ct))
        {
            return;
        }

        var topicLookup = await db.Topics.ToDictionaryAsync(t => (t.Level, t.Name), t => t.Id, ct);

        foreach (var q in Questions)
        {
            if (!topicLookup.TryGetValue((q.Level, q.TopicName), out var topicId))
            {
                throw new InvalidOperationException($"Seed topic not found: {q.Level} / {q.TopicName}");
            }

            db.Questions.Add(new Question
            {
                Id = Guid.NewGuid(),
                TopicId = topicId,
                Level = q.Level,
                QuestionText = q.QuestionText,
                OptionA = q.OptionA,
                OptionB = q.OptionB,
                OptionC = q.OptionC,
                OptionD = q.OptionD,
                CorrectOption = q.CorrectOption,
                TurkishExplanation = q.TurkishExplanation
            });
        }

        await db.SaveChangesAsync(ct);
        logger.LogInformation(
            "Seeded {Total} questions (L1: {L1}, L2: {L2}, L3: {L3}).",
            Questions.Length,
            Questions.Count(q => q.Level == L1),
            Questions.Count(q => q.Level == L2),
            Questions.Count(q => q.Level == L3));
    }
}
