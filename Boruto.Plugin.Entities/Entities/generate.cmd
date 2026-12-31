@echo off
call ..\..\Bor\Bin\Debug\Bor.exe setauth
call pac modelbuilder build --settingsTemplateFile builderSettings.json --outdirectory .
call ..\..\Bor\Bin\Debug\Bor.exe model
call ..\..\Bor\Bin\Debug\Bor.exe optionsets
call ..\..\Bor\Bin\Debug\Bor.exe fixmessageresponsepropertyname .\ProxyClasses
call ..\..\Bor\Bin\Debug\Bor.exe fixactivitypartygetter .\ProxyClasses
