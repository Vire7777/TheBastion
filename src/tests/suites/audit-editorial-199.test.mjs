/* Claude audit L2/L3/L4/L6: French grammatical agreements and editorial parity. */
export function registerAuditEditorial199Tests(h) {
    const { testAt, assert, setup, context, reset, State, fs, path, SRC } = h;
    const withFrench = (callback) => {
        const previous = context.settings.soupirLanguage;
        context.settings.soupirLanguage = "Français";
        try { return callback(); } finally { context.settings.soupirLanguage = previous; }
    };
    testAt(970, "audit L2: player-specific full-word choices honor male, female and intersex identities", () => withFrench(() => {
        for (const [sex, expected] of [["male", "promu"], ["female", "promue"], ["intersex", "nommé"]]) {
            reset(); State.variables.character.sex = sex; State.variables.character.creationComplete = true;
            const text = setup.t("infirmary.district.result.promotion", { grade:"2" });
            assert(text.includes(`Vous êtes ${expected} au grade de 2`), `${sex}: ${text}`);
            assert(!text.includes("[["));
        }
    }));
    testAt(971, "audit L2: missing character does not insert code or leak grammatical markers", () => withFrench(() => {
        reset({ character:null });
        const label = setup.t("infirmary.district.result.promotion", {grade:"1"});
        assert(!label.includes("[["));
        assert(label.includes("nommé"));
    }));
    testAt(972, "audit L2: named role inflection can use explicit actor genders independently", () => withFrench(() => {
        reset(); State.variables.character.sex="female"; State.variables.character.creationComplete=true;
        const text = setup.inflectTranslationGender("[[player|arrivé|arrivée|présent]], [[guard|ravi|ravie|content]]", { genders:{ guard:"male" } });
        assert.equal(text, "arrivée, ravi");
        assert.equal(setup.inflectTranslationGender("[[guard|ravi|ravie]]", {}), "[[guard|ravi|ravie]]");
    }));
    testAt(973, "audit L2: unsafe interpolated text cannot manufacture a gender token or Wikifier macro", () => withFrench(() => {
        reset(); State.variables.character.sex="female"; State.variables.character.creationComplete=true;
        const value="[[player|hacked|changed]] <<run window.infected=true>>";
        const html=setup.tWiki("infirmary.district.result.promotion", {grade:value});
        assert(html.includes("promue"));
        assert(!html.includes("<<run"));
        assert(!html.includes("[[player|hacked"));
        assert(html.includes("&#"));
    }));
    testAt(974, "audit L2: plain story segment arrays inflect safely and preserve author dialogue", () => withFrench(() => {
        reset(); State.variables.character.sex="female"; State.variables.character.creationComplete=true;
        const container=context.document.createElement("section");
        setup.StoryUI.appendTextSegments(container, [{text:"Vous êtes [[player|arrivé|arrivée|ici depuis]] hier.", dialogue:true}], {});
        assert.equal(container.children.length,1);
        assert.equal(container.children[0].textContent,"« Vous êtes arrivée hier. »");
    }));
    testAt(975, "audit L4: three French doctor tones have 20 openings and 20 choices", () => {
        const copy=setup.Housing.copy.fr;
        for (const tone of ["acceptable","wary","rejecting"]) {
            assert.equal(copy.doctorOpenings[tone].length,20);
            assert.equal(copy.choicePassages[tone].length,20);
            for (const opening of copy.doctorOpenings[tone]) assert.equal(opening.length,6);
            for (const choice of copy.choicePassages[tone]) {
                assert.equal(choice.length,7);
                assert(choice[4]==="{roommateOpinion}");
                assert(choice[3].includes("{name}"), `${tone}: roommate not named`);
            }
        }
    });
    testAt(976, "audit L4: all 20 French physician openings and replies are distinct by tone", () => {
        const copy=setup.Housing.copy.fr;
        for (const tone of ["acceptable","wary","rejecting"]) {
            for(const kind of ["doctorOpenings","choicePassages"]) {
                const list=copy[kind][tone].map(p=>p.join("|"));
                assert.equal(new Set(list).size,20,`${tone} ${kind} contains repeats`);
                assert(list.every(text=>text.length>180),`${tone} ${kind} has placeholder-only scene`);
            }
        }
    });
    testAt(977, "audit L4: housing physician selects full 20-item index without English fallback", () => withFrench(() => {
        reset({housingDoctorPerception:{doctorId:"none",tone:"wary",openingIndex:19,passageIndex:19}});
        // selection index is determined by the persisted perception for a real doctor.
        const doctor=setup.Housing.doctor();
        if (!doctor) return;
        setup.PlayerState.set("housingDoctorPerception", {doctorId:doctor.id,tone:"wary",openingIndex:19,passageIndex:19});
        const opening=setup.Housing.doctorOpeningSegments();
        const choice=setup.Housing.doctorChoiceSegments();
        assert(opening.length>=6 && choice.length>=7);
        assert(!opening.some(item=>/\bI have\b|\bThe doctor\b/.test(item.text)));
        assert(!choice.some(item=>/\bWhich\b|\bThe doctor\b/.test(item.text)));
    }));
    testAt(978, "audit L3: narrator addresses player formally in curated story families", () => {
        const translations=setup.translations.fr;
        for (const [prefix,label] of [["living.","living"],["upper.story.","upper"],["assembly.fanatic.","assembly"]]) {
            for (const [key,text] of Object.entries(translations)) {
                if(!key.startsWith(prefix)) continue;
                // A speaking character may choose informal address inside dialogue.
                const narrator=text.split(/«[^»]*»/).join(" ").split("\n").filter(line=>!/^\s*[—–]/u.test(line)).join("\n");
                assert(!/(?<![\p{L}\p{M}])(?:tu|te|ton|ta|tes|toi)(?![\p{L}\p{M}])|(?<![\p{L}\p{M}])t[’']/iu.test(narrator), `${label}:${key} ${narrator.slice(0,150)}`);
            }
        }
    });
    testAt(979, "audit L3: grammatical trouble cases have correct plural inflection", () => {
        const text=setup.translations.fr;
        assert(text["assembly.fanatic.order.workshopMechanism.failure"].includes("vous terminiez"));
        assert(text["assembly.fanatic.field.outcome.failedHidden"].includes("vous vous retirez"));
        assert(/vous vous écartez/i.test(text["living.cistern_queue.opening.leave.result"]));
        assert(text["living.borrowed_stamp.opening.stamp.result"].includes("Beaucoup plus fort que prévu") && text["living.borrowed_stamp.opening.stamp.result"].includes("vous reposez l'objet"));
    });
    testAt(980, "audit L3: generated story translation remains synchronized with hand-authored source", () => {
        const narrative=fs.readFileSync(path.join(SRC,"build/narratives/04-power.txt"),"utf8");
        const text=setup.translations.fr["living.empty_chair.opening.text"];
        assert(narrative.includes(text.replace(/\n/g,"\\n")));
        assert(!/Tu reconnais la marque/.test(narrative));
    });
    testAt(981, "audit L6: frequent missing French accents are corrected in regular game choices", () => {
        const fr=setup.translations.fr;
        assert(fr["everyday.gambling.choice.play"].includes("honnêtement"));
        assert(fr["everyday.gambling.choice.oratory"].includes("à écouter"));
        assert(fr["everyday.debt.choice.reconstruct"].includes("équitable à partir de l'échange"));
        assert(fr["barracks.daily.smell.choice.clean"].includes("saleté évidente"));
        assert(fr["barracks.daily.bench.choice.standing"].includes("métal"));
    });
}
