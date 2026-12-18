package com.masar.life;

import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * فلتر صارم: بنعدّي الرسائل المالية الجاية من بنك أو محفظة بس.
 *
 * أي رسالة تانية بتترمي فورًا من غير ما تتخزن ولا تتعرض ولا تتبعت — ده شرط
 * إعفاء "SMS-based money management" في جوجل بلاي، ومكتوب في الإفصاح جوه التطبيق.
 *
 * الشرط: (مرسل/نص فيه اسم بنك أو محفظة معروفة) + (مبلغ) + (كلمة حركة مالية).
 */
final class SmsFilter {

    private SmsFilter() {}

    // أسماء البنوك والمحافظ — مطابقة على المرسل أو نص الرسالة.
    private static final String[] BRANDS = new String[] {
            // محافظ وأرقام دفع
            "vodafone cash", "vodafonecash", "vf cash", "vfcash", "vodafone", "فودافون كاش", "فودافون",
            "instapay", "insta pay", "انستاباي", "إنستاباي", "انستا باي",
            "etisalat cash", "etisalatcash", "etisalat", "اتصالات كاش", "اتصالات",
            "orange cash", "orangecash", "orange", "اورنج كاش", "أورنج كاش", "اورنج",
            "we cash", "wecash", "we pay", "wepay", "وي كاش",
            "fawry", "فوري", "meeza", "ميزة", "valu", "فاليو", "aman", "أمان",
            "masary", "مصاري", "bee", "بي", "sadad", "سداد", "paymob", "پي موب", "contact", "كونتكت",
            "post for financial services", "البريد المصري", "بريد مصر",
            // بنوك
            "cib", "commercial international bank", "البنك التجاري الدولي",
            "nbe", "national bank of egypt", "البنك الأهلي", "الأهلي المصري", "al ahli",
            "banque misr", "بنك مصر", "bmisr",
            "qnb", "qatar national bank", "بنك قطر الوطني",
            "alexbank", "alex bank", "بنك الإسكندرية", "bank of alexandria",
            "hsbc", "aaib", "arab african international bank", "البنك العربي الأفريقي",
            "credit agricole", "كريدي أجريكول", "faisal", "فيصل", "adib", "abu dhabi islamic",
            "emirates nbd", "الإمارات دبي الوطني", "attijariwafa", "التجاري وفا",
            "suez canal bank", "بنك قناة السويس", "egbank", "إي جي بنك", "al baraka", "البركة",
            "saib", "بنك الاستثمار العربي", "nbk", "fab", "first abu dhabi", "mashreq", "المشرق",
            "citi", "citibank", "standard chartered", "بنك القاهرة", "banque du caire",
            "hdb", "housing and development bank", "بنك التعمير والإسكان",
            "idb", "industrial development bank", "midbank", "بنك مصر إيران",
            "agricultural bank", "البنك الزراعي", "central bank", "البنك المركزي",
            "paypal", "binance", "wise", "western union", "ويسترن يونيون",
    };

    private static final Pattern AMOUNT = Pattern.compile(
            "(?:\\d[\\d.,]*\\s*(?:ج\\.?\\s?م|جنيه|egp|le\\b|usd|\\$|ريال|درهم))"
                    + "|(?:(?:مبلغ|بقيمة|amount|egp|جنيه)\\s*[:]?\\s*\\d[\\d.,]*)",
            Pattern.CASE_INSENSITIVE);

    private static final Pattern TX_WORD = Pattern.compile(
            "خصم|سحب|إيداع|ايداع|تحويل|دفع|شراء|استلام|استلمت|رصيد|مدين|دائن|حوالة|سداد|فاتورة|إضافة|اضافة"
                    + "|debited|credited|withdrawn|deposit|transfer|payment|purchase|balance|paid|received|refund",
            Pattern.CASE_INSENSITIVE);

    static String normalize(String text) {
        if (text == null) return "";
        StringBuilder out = new StringBuilder(text.length());
        for (int i = 0; i < text.length(); i++) {
            char c = text.charAt(i);
            if (c >= '\u0660' && c <= '\u0669') out.append((char) ('0' + (c - '\u0660')));
            else if (c >= '\u06F0' && c <= '\u06F9') out.append((char) ('0' + (c - '\u06F0')));
            else out.append(c);
        }
        return out.toString().replaceAll("\\s+", " ").trim().toLowerCase(new Locale("ar", "EG"));
    }

    private static boolean brandMatch(String sender, String body) {
        String haystack = (sender == null ? "" : sender) + " \u0000 " + (body == null ? "" : body);
        for (String brand : BRANDS) {
            if (haystack.contains(brand)) return true;
        }
        return false;
    }

    /** الرسالة مالية؟ لازم مرسل/نص فيه اسم بنك أو محفظة + مبلغ + كلمة حركة. */
    static boolean isFinancial(String sender, String body) {
        String s = normalize(sender);
        String b = normalize(body);
        if (b.isEmpty()) return false;
        if (!brandMatch(s, b)) return false;
        Matcher amount = AMOUNT.matcher(b);
        if (!amount.find()) return false;
        return TX_WORD.matcher(b).find();
    }

    /** اسم المرسل للعرض (زي ما هو). */
    static String displaySender(String sender) {
        return sender == null || sender.trim().isEmpty() ? "bank" : sender.trim();
    }
}
