using System;

namespace JadeIncremental.Core
{
    /// <summary>
    /// v2 现金与数量格式化：低于 ¥100 精确显示到分/角（如 ¥0.50、¥8.40），大额自动换算万/亿或 K/M。
    /// </summary>
    public static class CurrencyFormatter
    {
        public static string FormatCash(double value)
        {
            if (double.IsNaN(value) || double.IsInfinity(value)) return "¥∞";
            string sign = value < 0 ? "-" : "";
            double abs = Math.Abs(value);

            if (abs < 100.0) return $"{sign}¥{abs:0.00}";
            if (abs < 10000.0) return $"{sign}¥{abs:0.#}";
            if (abs < 100000000.0) return $"{sign}¥{(abs / 10000.0):0.##}万";
            return $"{sign}¥{(abs / 100000000.0):0.##}亿";
        }

        public static string FormatInt(double value)
        {
            if (value < 10000) return Math.Floor(value).ToString("0");
            if (value < 100000000) return (value / 10000.0).ToString("0.#") + "万";
            return (value / 100000000.0).ToString("0.##") + "亿";
        }
    }
}
