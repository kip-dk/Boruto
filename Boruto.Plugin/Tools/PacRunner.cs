using Boruto.Extensions.Strings;
using System;
using System.Diagnostics;
using System.IO;

namespace Boruto.Tools
{
    internal class PacRunner
    {
        private static readonly string PAC_FILE = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "pac.txt");
        public void PacConnect(string connectionString)
        {
            if (!connectionString.StartsWith("key="))
            {
                throw new ArgumentException($"Expected connectionstring to start with key=");
            }

            Console.Write($"Resolve: {connectionString}....");

            if (System.IO.File.Exists(PAC_FILE)) 
            {
                var content = System.IO.File.ReadAllText(PAC_FILE);
                if (content == connectionString)
                {
                    Console.WriteLine($"Environment is already: { connectionString }");
                    return;
                }
            }

            var name = connectionString.Split('=')[1];

            RunPac("auth clear");
            RunPac($"auth create --name \"{name}\" --environment {connectionString.ResolveConnectionString()}");
            RunPac("auth list");

            System.IO.File.WriteAllText(PAC_FILE, connectionString);
            Console.WriteLine($"Environment set to: {connectionString}");
        }

        private void RunPac(string arguments)
        {
            var pac = Path.Combine(
                Environment.GetFolderPath(
                    Environment.SpecialFolder.LocalApplicationData),
                "Microsoft",
                "PowerAppsCLI",
                "pac.launcher.exe");

            if (!File.Exists(pac))
            {
                throw new FileNotFoundException("PAC CLI not found", pac);
            }

            var info = new ProcessStartInfo
            {
                FileName = pac,
                Arguments = arguments,
                UseShellExecute = false,
                CreateNoWindow = false
            };

            using (var process = Process.Start(info))
            {
                process.WaitForExit();

                if (process.ExitCode != 0)
                {
                    throw new InvalidOperationException(
                        $"PAC failed with exit code {process.ExitCode}");
                }
            }
        }
    }
}
