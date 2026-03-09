const statusText = document.getElementById("statusText");
const timingsList = document.getElementById("timings");
const imageElement = document.getElementById("mandelbrotImage");

const regions = {
    klasikinis: {
        width: 1000,
        height: 1000,
        centerX: -0.5,
        centerY: 0,
        zoom: 300,
        maxIterations: 2000
    },
    jurosArkliai: {
        width: 1000,
        height: 1000,
        centerX: -0.7435,
        centerY: 0.1314,
        zoom: 2500,
        maxIterations: 1500
    },
    sunkus: {
        width: 1000,
        height: 1000,
        centerX: -0.743643887543254235345435,
        centerY: 0.13182590425423542354235345435,
        zoom: 40000,
        maxIterations: 1000
    },
    benchMark: {
        width: 1000,
        height: 1000,
        centerX: -1,
        centerY: 0,
        zoom: 5000,
        maxIterations: 5000
    }
};

document.querySelectorAll(".region-btn").forEach(button => {
    button.addEventListener("click", async () => {
        const regionKey = button.dataset.region;
        const payload = regions[regionKey];
        await renderRegion(payload, regionKey);
    });
});

async function renderRegion(payload, regionName) {
    statusText.textContent = `Generuojama ${regionName}...`;
    timingsList.innerHTML = "";
    imageElement.style.display = "none";
    imageElement.removeAttribute("src");

    try {
        const response = await fetch("http://localhost:8080/calculate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`Serveris atsakė: ${response.status}`);
        }

        const data = await response.json();

        if (data.image) {
            imageElement.src = `data:image/png;base64,${data.image}`;
            imageElement.style.display = "block";
        }

        if (Array.isArray(data.runTimes)) {
            const threadLabels = [1, 2, 4, 8, 16];
            const baseTime = data.runTimes[0];

            data.runTimes.forEach((time, index) => {
                const li = document.createElement("li");

                let text = threadLabels[index] == 1 ? `${threadLabels[index]} Gija: ${time} ms` 
                                                    : threadLabels[index] == 16 ? `${threadLabels[index]} Gijų: ${time} ms`  
                                                    : `${threadLabels[index]} Gijos: ${time} ms`;

                if (index !== 0) {
                    const speedup = (baseTime / time).toFixed(2);
                    text += `  |  ${speedup}x greičiau`;
                }

                li.textContent = text;
                timingsList.appendChild(li);
            });
        }

        statusText.textContent = `Baigta ${regionName}.`;
    } catch (error) {
        statusText.textContent = `Užklausa atmesta: ${error.message}`;
    }
}