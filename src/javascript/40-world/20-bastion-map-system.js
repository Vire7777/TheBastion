"use strict";

/*
 * SOUPIR: The Bastion
 * Interactive bastion map labels and unrestricted district navigation.
 */
Macro.add("bastionmap", {
    handler() {
        setup.World.openMap();

        const section = document.createElement("section");
        section.className = "bastion-map-screen";

        const header = document.createElement("header");
        header.className = "bastion-map-header";

        const title = document.createElement("h1");
        title.textContent = setup.t("bastion.map.title");
        title.setAttribute("data-ui-icon", "map");

        const instructions = document.createElement("p");
        instructions.textContent = setup.t("bastion.map.instructions.first");

        header.append(title, instructions);
        if (setup.BastionWeather) {
            const weatherStatus = setup.BastionWeather.renderStatus();
            if (weatherStatus) header.appendChild(weatherStatus);
        }

        const frame = document.createElement("div");
        frame.className = "bastion-map-frame";

        const image = document.createElement("img");
        image.className = "bastion-map-image";
        image.src = "assets/bastion-map.webp";
        image.alt = setup.t("bastion.map.alt");
        frame.appendChild(image);

        const mapWarning = document.createElement("p");
        mapWarning.className = "bastion-map-load-warning";
        mapWarning.textContent = setup.t("bastion.map.loadFailure");
        mapWarning.hidden = true;

        const setMapAvailability = available => {
            section.classList.toggle("is-map-unavailable", !available);
            mapWarning.hidden = available;
        };
        image.addEventListener("load", () => setMapAvailability(true));
        image.addEventListener("error", () => setMapAvailability(false));
        if (image.complete) setMapAvailability(image.naturalWidth > 0);

        const currentId = Number(setup.WorldState.locationId()) || 1;

        Object.values(setup.World.locations).forEach(location => {
            const current = location.id === currentId;
            const button = document.createElement("button");
            button.type = "button";
            button.className = `bastion-map-hotspot bastion-map-hotspot-${location.id}${current ? " is-current" : ""}`;

            button.dataset.locationId = String(location.id);
            button.dataset.debugLabel = setup.t("bastion.map.textNavigation.go", { place: setup.World.locationName(location.id) });
            if (current) {
                button.setAttribute("aria-current", "location");
            }

            const tooltip = document.createElement("span");
            tooltip.className = "bastion-map-tooltip";

            const name = document.createElement("strong");
            name.textContent = setup.World.locationName(location.id);

            tooltip.appendChild(name);
            if (current) {
                const status = document.createElement("small");
                status.textContent = setup.t("bastion.map.status.current");
                tooltip.appendChild(status);
            }
            button.appendChild(tooltip);
            frame.appendChild(button);
        });

        const legend = document.createElement("div");
        legend.className = "bastion-map-legend";
        legend.setAttribute("aria-hidden", "true");

        const addLegend = (className, key) => {
            const item = document.createElement("span");
            item.className = "bastion-map-legend-item";
            const marker = document.createElement("i");
            marker.className = className;
            item.append(marker, document.createTextNode(setup.t(key)));
            legend.appendChild(item);
        };

        addLegend("is-current", "bastion.map.legend.current");

        const textNavigation = document.createElement("section");
        textNavigation.className = "bastion-map-text-navigation";

        const textNavigationTitle = document.createElement("h2");
        textNavigationTitle.textContent = setup.t("bastion.map.textNavigation.title");
        textNavigationTitle.setAttribute("data-ui-icon", "compass");

        const textNavigationDescription = document.createElement("p");
        textNavigationDescription.textContent = setup.t("bastion.map.textNavigation.description");

        const textNavigationGrid = document.createElement("div");
        textNavigationGrid.className = "bastion-map-text-navigation-grid";

        const districtIcons = ["", "shield", "compass", "cross", "market", "bug", "leaf", "box", "anvil", "food", "home", "council", "flag", "star"];
        Object.values(setup.World.locations).forEach(location => {
            const current = location.id === currentId;
            const button = document.createElement("button");
            button.type = "button";
            button.className = `bastion-map-text-button${current ? " is-current" : ""}`;
            button.dataset.locationId = String(location.id);
            button.setAttribute("data-ui-icon", districtIcons[location.id] || "compass");
            const travelMinutes = current ? 0 : setup.World.travelMinutes(currentId, location.id);
            const place = setup.World.locationName(location.id);
            const accessibleLabel = setup.t(current ? "bastion.map.textNavigation.current" : "bastion.map.textNavigation.goTimed", {
                place, minutes: travelMinutes
            });
            button.setAttribute("aria-label", accessibleLabel);
            const marker = document.createElement("span");
            marker.className = "map-route-marker-376";
            marker.setAttribute("aria-hidden", "true");
            const number = document.createElement("span");
            number.className = "map-route-number-376";
            number.textContent = String(location.id);
            marker.appendChild(number);
            const details = document.createElement("span");
            details.className = "map-route-details-376";
            const name = document.createElement("strong");
            name.textContent = place;
            const duration = document.createElement("small");
            duration.textContent = setup.t(current ? "bastion.map.textNavigation.here" : "bastion.map.textNavigation.duration", { minutes: travelMinutes });
            details.append(name, duration);
            button.append(marker, details);
            button.disabled = current;
            if (current) button.setAttribute("aria-current", "location");
            else button.addEventListener("click", () => setup.World.travel(location.id));
            textNavigationGrid.appendChild(button);
        });

        textNavigation.append(textNavigationTitle, textNavigationDescription, textNavigationGrid);
        section.append(header, frame, mapWarning, legend, textNavigation);
        this.output.appendChild(section);
    }
});

$(document).on("click", ".bastion-map-hotspot[data-location-id]", function (event) {
    event.preventDefault();
    setup.World.travel(Number(this.dataset.locationId));
});
