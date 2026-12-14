using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Boruto.Extensions.Strings
{
    public static class StringsMethods
    {
        [System.Diagnostics.DebuggerNonUserCode()]
        public static string FirstToUpper(this string value)
        {
            if (string.IsNullOrEmpty(value))
            {
                return value;
            }

            return value.First().ToString().ToUpper() + value.Substring(1).ToLower();
        }

        [System.Diagnostics.DebuggerNonUserCode()]
        public static string MaxLength(this string value, int maxLen)
        {
            if (string.IsNullOrEmpty(value))
            {
                return value;
            }

            if (value.Length <= maxLen)
            {
                return value;
            }
            return value.Substring(0, maxLen);
        }

        [System.Diagnostics.DebuggerNonUserCode()]
        public static string MustEndWith(this string value, string endwith)
        {
            if (!string.IsNullOrEmpty(value) && value.EndsWith(endwith))
            {
                return value;
            }

            if (string.IsNullOrEmpty(value))
            {
                return endwith;
            }

            return $"{value}{endwith}";
        }

        [System.Diagnostics.DebuggerNonUserCode()]
        public static string MustStartWith(this string value, string startwith)
        {
            if (!string.IsNullOrEmpty(value) && value.StartsWith(startwith))
            {
                return value;
            }

            if (string.IsNullOrEmpty(value))
            {
                return startwith;
            }

            return $"{startwith}{value}";
        }


        [System.Diagnostics.DebuggerNonUserCode()]
        public static string ResolveConnectionString(this string value)
        {
            if (!string.IsNullOrEmpty(value) && value.StartsWith("key="))
            {
                var service = new Implementations.Services.SecurityService();
                var name = value.Substring(4).Trim();
                return service.Decrypt(name, "conn.txt");
            }

            if (!string.IsNullOrEmpty(value) && value.StartsWith("ns="))
            {
                var service = new Implementations.Services.SecurityNSService();
                var name = value.Substring(3).Trim();
                return service.Decrypt(name, "conn.txt");
            }
            return value;
        }
    }
}
