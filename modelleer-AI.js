function AddAIAntwoord(vraagaanAI, inputtext, kop) {     // Add text to AI textarea (kop: optional header text)
        // Get the current content of the textarea
        var currentContent = $("#AIresponse").val();

        // Create the header line
        var headerLine = "**********" + " UITLEG OVER " + (kop || vraagaanAI) + " ***********\n";

        // Combine the header line, new input text, and the current content
        var newContent = headerLine + inputtext + "\n\n" + currentContent;

        // Set the new content of the textarea
        $("#AIresponse").val(newContent);

        // Scroll to the top of the textarea
        $("#AIresponse").scrollTop(0);

    }

// Define a flag to track if RequestAIuitleg has been called before
let isFirstRequest = true;

// Track the last time RequestAIuitleg was called
let lastRequestTime = 0;

// Throttle time in milliseconds (20 seconds = 20000 milliseconds)
const THROTTLE_TIME = 20000;

function RequestAIuitleg(uitleg, isVrijeVraag = false, kop) {
    const currentTime = Date.now();
    
    // Check if enough time has passed since the last request
    if (currentTime - lastRequestTime < THROTTLE_TIME) {
        const remainingTime = Math.ceil((THROTTLE_TIME - (currentTime - lastRequestTime)) / 1000);
        console.warn(`RequestAIuitleg is throttled. Please wait ${remainingTime} seconds before making another request.`);
        $("#AIresponse").val($("#AIresponse").val() +'\nWacht alsjeblieft even met een nieuwe vraag...\n');
        $("#AIresponse").scrollTop($("#AIresponse")[0].scrollHeight); // Scroll to bottom
        return; // Exit the function without making the request
    }
    
    // Update the last request time
    lastRequestTime = currentTime;
    
    // Clear the textarea if this is the first call
    if (isFirstRequest) {
        $("#AIresponse").val(""); // Clear the content of the textarea
        isFirstRequest = false; // Set the flag to false after the first call
    }
    
    modelRegels = m.modelregels_editor.getValue();
    startWaarden = m.startwaarden_editor.getValue();
    iteraties = NBox.value;
    chatID = m.chatID;  // chatID zorgt ervoor dat berichten niet door elkaar lopen
    
    console.log("ChatID:", chatID);
    console.log("Modelregels:", modelRegels);
    console.log("Iteraties:", iteraties);
    console.log("Startwaarden:", startWaarden);
    console.log("Nadruk bij uitleg:", uitleg);

    let geduldString = "\nEven geduld!!!";
    $("#AIresponse").val($("#AIresponse").val() + geduldString);
    $("#AIresponse").scrollTop($("#AIresponse")[0].scrollHeight); // Scroll to bottom

    fetch(active_url, { 
        method: "POST",
        headers: { "Content-type": "application/json; charset=UTF-8" },
        body: JSON.stringify({ chatID: chatID, title: "Request uitleg", 
                                modelregels: modelRegels, startwaarden: startWaarden,
                                iteraties: iteraties, uitleg: uitleg, 
                                isVrijeVraag: isVrijeVraag })
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        console.log("Successfully sent AI uitleg request:", data);
        // Remove all occurrences of "Even geduld!!!"
        let currentContent = $("#AIresponse").val();
        let newContent = currentContent.replace(new RegExp(geduldString, "g"), ""); // Use a global regex to remove all occurrences

        // Update the textarea and add the actual AI output
        $("#AIresponse").val(newContent);
    AddAIAntwoord(uitleg, data.AIoutput, kop);
    })
    .catch(error => {
        console.error("Error:", error);
        alert("Error sending AI uitleg request. See console for details.");
    });

}

// Knop "Leg model uit" (naast de titel van het model): de bedoeling van het model en in grote lijnen
// de modelregels en startwaarden. Gaat als vrije vraag naar het hulpje, met deze opdracht:
var MODEL_UITLEG_VRAAG =
    "Leg in eenvoudige taal uit wat de bedoeling van dit model is: wat wordt er gemodelleerd en " +
    "welke natuurkunde zit erachter? Beschrijf daarna in grote lijnen wat de modelregels en de " +
    "startwaarden doen, zonder elke regel apart te bespreken. Sluit af met de tip: wil je meer weten " +
    "over de modelregels of de startwaarden, druk dan op de knop Uitleg bij Modelregels of " +
    "Startwaarden, of vul daar een regelnummer in.";

$("#ModelUitleg").click(function() {
    RequestAIuitleg(MODEL_UITLEG_VRAAG, true, "HET MODEL");
});

$("#ModelregelsUitleg").click(function() {   // uitleg over modelregels
    
    if ($("#ModelRegelNr").val().length > 0) { // if a specific modelregel number is given
       var regelnummer = $("#ModelRegelNr").val(); // Get the current content of the input
        console.log("Model regelnummer:", regelnummer);

// Check if regelnummer is a numeric value between 1 and the number of lines in modelregels
        if (!isNaN(regelnummer) && Number.isInteger(Number(regelnummer))) {
            var regelnummerInt = parseInt(regelnummer);
            var modelRegels = m.modelregels_editor.getValue();
            var modelRegelLines = modelRegels.split("\n");
            var numLines = modelRegelLines.length;

            if (regelnummerInt >= 1 && regelnummerInt <= numLines) {
                RequestAIuitleg( "modelregel " + modelRegelLines[regelnummerInt-1] );  // Send the regelnummer to the AI for explanation
                $("#ModelRegelNr").val(''); // Clear the input field after sending the regelnummer
            } else {
                console.log("Regelnummer out of range. Must be between 1 and " + numLines);
            }
        } else {
            console.log("Regelnummer is not a valid integer.");
        }
    } else {
        RequestAIuitleg( "alle modelregels" );   // nadruk op uitleg van alle modelregels
    }
});

$("#StartwaardenUitleg").click(function() {  // uitleg over startwaarden

    if ($("#StartwaardenRegelNr").val().length > 0) { // if a specific modelregel number is given
       var regelnummer = $("#StartwaardenRegelNr").val(); // Get the current content of the input
        console.log("Model startwaarde:", regelnummer);

// Check if regelnummer is a numeric value between 1 and the number of lines in startwaarden
        if (!isNaN(regelnummer) && Number.isInteger(Number(regelnummer))) {
            var regelnummerInt = parseInt(regelnummer);
            var startWaarden = m.startwaarden_editor.getValue();
            var startWaardenLines = startWaarden.split("\n");
            var numLines = startWaardenLines.length;

            if (regelnummerInt >= 1 && regelnummerInt <= numLines) {
                RequestAIuitleg( "modelregel " + startWaardenLines[regelnummerInt-1] );  // Send the regelnummer to the AI for explanation
                $("#StartwaardenRegelNr").val(''); // Clear the input field after sending the regelnummer
            } else {
                console.log("Regelnummer out of range. Must be between 1 and " + numLines);
            }
        } else {
            console.log("Regelnummer is not a valid integer.");
        }
    } else {
        RequestAIuitleg( "alle startwaarden" ); // nadruk op uitleg van alle startwaarden
    }    
    
});

$("#AIresponse").keypress(function(event) {
    if (event.which == 13) { // Check if the key pressed was ENTER (keyCode 13)
       
        var text = $(this).val(); // Get the current content of the textarea
        var lines = text.split("\n"); // Split the text into an array of lines
        var lastLine = lines[lines.length - 1]; // Get the second-to-last line (the last line before the ENTER)

        console.log("Last line typed:", lastLine);

        if (lastLine.length >= 5) {
            RequestAIuitleg( lastLine );  // Send the last line to the AI for explanation
        } else {
            console.log("Last line too short, not sending to AI.");
        } 

    }
});


$("#AI_vraag").keypress(function(event) {   // algemene vrije vraag aan AI
    if (event.which == 13) { // Check if the key pressed was ENTER (keyCode 13)
        event.preventDefault(); // Prevent the default action of the ENTER key

        var vraag = $(this).val(); // Get the current content of the input
        console.log("AI Vraag:", vraag);

        if (vraag.length >= 5) {
            RequestAIuitleg( vraag, true );  // Send the vraag to the AI for explanation
            $(this).val(''); // Clear the input field after sending the vraag
        } else {
            console.log("Vraag too short, not sending to AI.");
        }
    }
});

$("#ModelRegelNr").keypress(function(event) {
    if (event.which == 13) { // Check if the key pressed was ENTER (keyCode 13)
        event.preventDefault(); // Prevent the default action of the ENTER key

        var regelnummer = $(this).val(); // Get the current content of the input
        console.log("Model regelnummer:", regelnummer);

// Check if regelnummer is a numeric value between 1 and the number of lines in modelregels
        if (!isNaN(regelnummer) && Number.isInteger(Number(regelnummer))) {
            var regelnummerInt = parseInt(regelnummer);
            var modelRegels = m.modelregels_editor.getValue();
            var modelRegelLines = modelRegels.split("\n");
            var numLines = modelRegelLines.length;

            if (regelnummerInt >= 1 && regelnummerInt <= numLines) {
                RequestAIuitleg( "modelregel " + modelRegelLines[regelnummerInt-1] );  // Send the regelnummer to the AI for explanation
                $(this).val(''); // Clear the input field after sending the regelnummer
            } else {
                console.log("Regelnummer out of range. Must be between 1 and " + numLines);
            }
        } else {
            console.log("Regelnummer is not a valid integer.");
        }
    }
});

$("#StartwaardenRegelNr").keypress(function(event) {
    if (event.which == 13) { // Check if the key pressed was ENTER (keyCode 13)
        event.preventDefault(); // Prevent the default action of the ENTER key

        var regelnummer = $(this).val(); // Get the current content of the input
        console.log("Startwaarden regelnummer:", regelnummer);

// Check if regelnummer is a numeric value between 1 and the number of lines in modelregels
        if (!isNaN(regelnummer) && Number.isInteger(Number(regelnummer))) {
            var regelnummerInt = parseInt(regelnummer);
            var startWaarden = m.startwaarden_editor.getValue();
            var startWaardenLines = startWaarden.split("\n");
            var numLines = startWaardenLines.length;

            if (regelnummerInt >= 1 && regelnummerInt <= numLines) {
                RequestAIuitleg( "startwaarde " + startWaardenLines[regelnummerInt-1] );  // Send the regelnummer to the AI for explanation
                $(this).val(''); // Clear the input field after sending the regelnummer
            } else {
                console.log("Regelnummer out of range. Must be between 1 and " + numLines);
            }
        } else {
            console.log("Regelnummer is not a valid integer.");
        }
    }
});

