using Boruto.Extensions.Strings;
using System;
using System.Collections.Generic;
using System.ComponentModel.Composition.Hosting;
using System.Drawing;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Bor
{
    internal class Program
    {
        static async Task Main(string[] args)
        {
            if (args == null || args.Length == 0)
            {
                Console.WriteLine($"Please provide tool as first argument.");
                return;
            }

            var tool = args[0];

            args = args.Skip(1).ToArray();

            var aggregateCatalog = new AggregateCatalog();
            aggregateCatalog.Catalogs.Add(new AssemblyCatalog(typeof(Bor.Program).Assembly));

            using (var container = new CompositionContainer(aggregateCatalog))
            {

                switch (tool)
                {
                    case "deploy":
                        {
                            //onsole.WriteLine("Attach debugger now");
                            //Console.ReadLine();

                            var configString = System.Configuration.ConfigurationManager.ConnectionStrings["CRM"].ConnectionString;
                            var connectionString = Bor.XrmOrganization.ConnectionString.ResolveConnectionStringFromStorage(configString);
                            using (var instance = new Microsoft.PowerPlatform.Dataverse.Client.ServiceClient(connectionString))
                            {
                                var deployer = new Boruto.Deployment.Deployer(instance);
                                deployer.Deploy();
                            }
                            break;
                        }
                    case "model":
                        {
                            var configString = System.Configuration.ConfigurationManager.ConnectionStrings["CRM"].ConnectionString;
                            var connectionString = Bor.XrmOrganization.ConnectionString.ResolveConnectionStringFromStorage(configString);
                            using (var instance = new Microsoft.PowerPlatform.Dataverse.Client.ServiceClient(connectionString))
                            {
                                var deployer = new Boruto.Tools.Tool(instance);
                                deployer.GenerateIUnitOfWork();
                            }
                            break;
                        }
                    case "optionsets":
                        {
                            var configString = System.Configuration.ConfigurationManager.ConnectionStrings["CRM"].ConnectionString;
                            var connectionString = Bor.XrmOrganization.ConnectionString.ResolveConnectionStringFromStorage(configString);
                            using (var instance = new Microsoft.PowerPlatform.Dataverse.Client.ServiceClient(connectionString))
                            {
                                var deployer = new Boruto.Tools.Tool(instance);
                                deployer.GenerateOptionSetValueProperties();
                            }
                            break;

                        }
                    case "createkey":
                        {
                            var service = new Boruto.Implementations.Services.SecurityService();
                            Console.Write($"Enter key name: ");
                            var keyname = Console.ReadLine();
                            Console.Write("Enter key: ");
                            var key = Console.ReadLine();
                            service.SaveKey(keyname, key);
                            Console.WriteLine($"Key was created.");
                            break;
                        }
                    case "createconnectionstring":
                        {
                            var service = new Boruto.Implementations.Services.SecurityService();
                            Console.Write($"Enter key name: ");
                            var keyname = Console.ReadLine();
                            Console.Write("Enter connectionstring: ");
                            var conn = Console.ReadLine();
                            service.Encrypt(keyname, "conn.txt", conn);
                            Console.WriteLine("Connectionstring was stored");
                            break;
                        }
                    case "print-conn":
                        {
                            var service = new Boruto.Implementations.Services.SecurityService();
                            Console.Write($"Enter key name: ");
                            var keyname = Console.ReadLine();
                            var conn = service.Decrypt(keyname, "conn.txt");
                            Console.WriteLine($"Fandt: { conn }");
                            break;
                        }
                    case "setauth":
                        {
                            Boruto.Tools.Tool.PacAuth("key=BORUTOPAC");
                            break;
                        }
                    case "resolvens":
                        {
                            var result = "ns=UNDEV".ResolveConnectionString();
                            Console.WriteLine($"Result: { result }" );
                            break;
                        }
                    case "resolve":
                        {
                            var result = "key=UNDEV".ResolveConnectionString();
                            Console.WriteLine($"Result: {result}");
                            break;
                        }
                    case "saveconnectionstrings":
                    {
                            Console.Write($"Please provide filename: ");
                            var file = Console.ReadLine();
                            Boruto.Tools.Tool.SaveConnectionSettings(file);

                            break;
                    }
                    case "savensconnectionstrings":
                        {
                            Console.Write($"Please provide filename: ");
                            var file = Console.ReadLine();
                            Boruto.Tools.Tool.SaveNSConnectionSettings(file);

                            break;
                        }
                    case "fixactivitypartygetter":
                        {
                            var file = args != null && args.Length > 0 ? args[0] : null;

                            if (string.IsNullOrEmpty(file))
                            {
                                Console.Write($"Please provide path for entity classes");
                                file = Console.ReadLine();
                            }
                            Boruto.Tools.Tool.FixActivityPartyGetter(file);
                            break;
                        }
                    case "fixmessageresponsepropertyname":
                        {
                            var file = args != null && args.Length > 0 ? args[0] : null;

                            if (string.IsNullOrEmpty(file))
                            {
                                Console.Write($"Please provide path for message classes");
                                file = Console.ReadLine();
                            }
                            Boruto.Tools.Tool.FixActionMessageResponseSetters(file);
                            break;

                        }
                    default:
                        {
                            ICmd cmd = null;
                            try
                            {
                                cmd = container.GetExportedValue<ICmd>(args[0]);
                            }
                            catch (Exception ex)
                            {
                                Console.WriteLine($"Error: {ex.Message}");
                                Console.WriteLine(ex.StackTrace);
                                var inner = ex.InnerException;

                                while (inner != null)
                                {
                                    Console.WriteLine($"  Inner: {inner.Message}");
                                    inner = inner.InnerException;
                                }
                                Console.Write("Press [Enter] to continue.");
                                Console.ReadLine();
                                return;
                            }
                            await cmd.ExecuteAsync(args.Skip(1).ToArray());
                            break;
                        }
                }
            }
        }
    }
}
