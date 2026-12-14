"use strict";

/* Spanish texts for 67-material-social-decisions.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const i18n={
        es:{
            helpReturned:{actor:"«Cuando me quedé sin nada, {other} compartió conmigo. Antes yo le había hecho un favor. Esas cosas se devuelven».",
                target:"«Más tarde, a {other} se le acabaron las reservas. Compartí lo que tenía. No había olvidado quién me había echado una mano antes»."},
            helpContinues:{actor:"«Volví a compartir mis reservas con {other}. La escasez no se acabó el primer día».",
                target:"«{other} lo volvió a hacer: otra parte para mí. Todavía la necesitaba, y {other} lo sabía»."},
            practicalAmends:{actor:"«Había acusado a {other} sin pruebas. Después le llevé parte de mis reservas. Las palabras, en cambio, siguen ahí».",
                target:"«Después de su acusación sin pruebas, {other} me trajo parte de sus reservas. Las acepté. Tenía hambre. Perdonar es otra cosa»."},
            helpRefused:{actor:"«Le pedí a {other} que compartiera sus reservas. Había, las vi. Pero con nuestra vieja pelea... La respuesta fue no».",
                target:"«{other} me pidió parte de mis reservas. Podría haberlo hecho. Dije que no. Después de lo que nos habíamos dicho, me pareció... no sé. Justo. En ese momento»."},
            workplaceDistance:{actor:"«Desde nuestra pelea por las reservas, en el trabajo me pongo en la otra punta cuando está {other}».",
                target:"«En el trabajo, con {other}, es hola y adiós y poco más. Desde aquel asunto de las reservas, no veo qué más podríamos decirnos»."}}
    };
    for(const [lang,entries] of Object.entries(i18n))for(const [kind,lines] of Object.entries(entries))
        for(const [role,value] of Object.entries(lines))
            setup.translations[lang][`social021.material037.${kind}.${role}`]=value.trim();
}
