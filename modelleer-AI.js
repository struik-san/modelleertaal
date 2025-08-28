function AddAIAntwoord(vraagaanAI, inputtext) {     // Add text to AI textarea
        // Get the current content of the textarea
        var currentContent = $("#AIresponse").val();
        
        // Check if the textarea is empty
        if (currentContent.length > 0) {
            // Marking new text input with asterisks and two new lines
            var newContent = currentContent + "\n**************************\n" + "-----> " + vraagaanAI + "\n" + inputtext;
        } else {
            // Just put the AIoutput there
            var newContent = "-----> " + vraagaanAI + "\n" + inputtext;
        }
        // Set the new content of the textarea
        newContent = newContent + "\n";  // add a new line at the end
        $("#AIresponse").val(newContent);
        $("#AIresponse").scrollTop($("#AIresponse")[0].scrollHeight); // Scroll to bottom

    }

function RequestAIuitleg(uitleg) {
    
    modelRegels = m.modelregels_editor.getValue();
    startWaarden = m.startwaarden_editor.getValue();
    chatID = m.chatID;  // chatID zorgt ervoor dat berichten niet door elkaar lopen
    
    console.log("ChatID:", chatID);
    console.log("Modelregels:", modelRegels);
    console.log("Startwaarden:", startWaarden);
    console.log("Nadruk bij uitleg:", uitleg);

    let geduldString = "\nEven geduld!!!";
    $("#AIresponse").val($("#AIresponse").val() + geduldString);
    $("#AIresponse").scrollTop($("#AIresponse")[0].scrollHeight); // Scroll to bottom

   
    fetch("https://n8n.saarensuus.nl/webhook/e8f5ceca-ae6c-42d0-9e14-2477602352e1", {
        method: "POST",
        headers: { "Content-type": "application/json; charset=UTF-8" },
        body: JSON.stringify({ chatID: chatID, title: "Request uitleg", 
                                modelregels: modelRegels, startwaarden: startWaarden,
                                uitleg: uitleg })
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        console.log("Successfully sent AI uitleg request:", data);
        let currentContent = $("#AIresponse").val();
        let newContent = currentContent.replace(geduldString, ""); // Remove "Even geduld!!!"
        AddAIAntwoord(uitleg, data.AIoutput)        
    })
    .catch(error => {
        console.error("Error:", error);
        alert("Error sending AI uitleg request. See console for details.");
    });

}

$("#AIuitleg").click(function() {
    
    RequestAIuitleg( "modelregels" );   // nadruk op uitleg van de modelregels
    
});

$("#StartwaardenUitleg").click(function() {
    
    RequestAIuitleg( "startwaarden" ); // nadruk op uitleg van de startwaarden
    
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


$("#AI_vraag").keypress(function(event) {
    if (event.which == 13) { // Check if the key pressed was ENTER (keyCode 13)
        event.preventDefault(); // Prevent the default action of the ENTER key

        var vraag = $(this).val(); // Get the current content of the input
        console.log("AI Vraag:", vraag);

        if (vraag.length >= 5) {
            RequestAIuitleg( vraag );  // Send the vraag to the AI for explanation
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

