/*
* Modelleertaal WebApp Configuration
*/

var config_js_loaded = true;


var N_default = 1500;

// Struiklab: eenheden met blokhaken (v = 0 '[m/s]) niet tonen in de grafiek, de tabel en de downloads.
// Zet op true om Toms eenheden weer te tonen.
var eenheden_tonen = false;

// Struiklab: de keuze Tekst | Tekst + grafisch verbergen; het model is altijd alleen tekst.
// Zet op true om Toms grafische model weer te tonen.
var grafisch_tonen = false;		// default waarde voor N (aantal iteraties)

var urls = {
    test: 'aHR0cHM6Ly9uYWNodGplLnN0cnVpa2xhYi5ubC93ZWJob29rLXRlc3QvZThmNWNlY2EtYWU2Yy00MmQwLTllMTQtMjQ3NzYwMjM1MmUx',
    production: 'aHR0cHM6Ly9uYWNodGplLnN0cnVpa2xhYi5ubC93ZWJob29rL2U4ZjVjZWNhLWFlNmMtNDJkMC05ZTE0LTI0Nzc2MDIzNTJlMQ=='
};

// Define the active environment (set to 'test' or 'production')
var active_environment = 'production'; // Change this to 'production' for production
//var active_environment = 'test'; // Change this to 'test' for testing

// Get the active URL based on the environment
var active_url = atob(urls[active_environment]);

var base_url = 'https://modelleren.struiklab.nl/index.html';

// titelbalk bovenaan
var title = 'Modelleertaal met hulpje';
var title_link = 'https://www.github.com/tomkooij/modelleertaal';

// definitie van het "profiel", welke knoppen staan aan enz.
var full_webapp = [
            {id: "#model_keuze", action: "show"},
            {id: "#permalink", action: "show"},
          ];

var leerling_versie = [
            // Uitgekleede webapp met zo min mogelijk afleiding
            // bovenste blok
            {id: "#model_keuze", action: "show"},
            {id: "#permalink", action: "hide"},
          ];

var profiellen = [leerling_versie, full_webapp];
var actieve_profiel = 0;   // het profiel dat als eerste geladen wordt. Telt vanaf 0.
