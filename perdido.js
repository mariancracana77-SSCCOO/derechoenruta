// «Me he perdido» (v290, lo pidió Lorena: «un botón de me he perdido que esté siempre… que te lleve a donde tienes que ir y te
// explique, no por letra, sino de manera visual, como una animación del móvil… y que puedas elegir el idioma»; y luego: «un vídeo
// tutorial que mueva la app en los idiomas que quieras y te explique cada apartado»).
// Al tocar «Me he perdido» (barra de arriba) sale «¿Qué quieres hacer?». Al elegir, la app se mueve SOLA como un vídeo: va a la
// pantalla, ilumina el sitio, un dedo lo toca y una voz lo explica (voz del propio móvil, gratis y sin internet) en el idioma
// elegido. Se puede pausar, ir atrás, adelante o cerrar. Solo se mueve por la app: no pulsa nada que cambie datos ni guarda nada
// (solo recuerda el idioma y si la voz va encendida, en este móvil: ccoo-tut-idioma, ccoo-tut-voz).
(function () {
  "use strict";
  const btn = document.getElementById("ar-perdido"); if (!btn) return;
  const ec = (s) => (typeof esc === "function" ? esc(s) : String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])));
  const ico = (n, c) => (typeof icono === "function" ? icono(n, c) : "");
  const lee = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (_) { return d; } };
  const pon = (k, v) => { try { localStorage.setItem(k, v); } catch (_) { /* sin almacenamiento */ } };

  const IDIOMAS = [["es", "Español", "es-ES"], ["ro", "Română", "ro-RO"], ["pt", "Português", "pt-PT"], ["fr", "Français", "fr-FR"], ["en", "English", "en-GB"], ["ar", "العربية", "ar-SA"]];
  const UI = {
    es: { tit: "Me he perdido", que: "¿Qué quieres hacer?", sub: "Elige y la app te lleva y te lo enseña, como en un vídeo.", idioma: "Idioma de la explicación", todo: "Ver toda la app, paso a paso", cerrar: "Cerrar", atras: "Atrás", sig: "Siguiente", pausa: "Pausa", sigue: "Seguir", voz: "Voz", paso: "Paso {n} de {t}", fin: "Ya está. Si te vuelves a perder, toca «Me he perdido» aquí arriba.", otra: "Ver otra cosa", sinvoz: "Este móvil no tiene voz en este idioma: lee el texto." },
    ro: { tit: "M-am pierdut", que: "Ce vrei să faci?", sub: "Alege și aplicația te duce acolo și îți arată, ca într-un video.", idioma: "Limba explicației", todo: "Vezi toată aplicația, pas cu pas", cerrar: "Închide", atras: "Înapoi", sig: "Înainte", pausa: "Pauză", sigue: "Continuă", voz: "Voce", paso: "Pasul {n} din {t}", fin: "Gata. Dacă te pierzi din nou, apasă «M-am pierdut» aici sus.", otra: "Vezi altceva", sinvoz: "Telefonul nu are voce în această limbă: citește textul." },
    pt: { tit: "Estou perdido", que: "O que queres fazer?", sub: "Escolhe e a app leva-te lá e mostra-te, como num vídeo.", idioma: "Língua da explicação", todo: "Ver a app toda, passo a passo", cerrar: "Fechar", atras: "Voltar", sig: "Seguinte", pausa: "Pausa", sigue: "Continuar", voz: "Voz", paso: "Passo {n} de {t}", fin: "Pronto. Se te perderes outra vez, toca «Estou perdido» aqui em cima.", otra: "Ver outra coisa", sinvoz: "Este telemóvel não tem voz nesta língua: lê o texto." },
    fr: { tit: "Je suis perdu", que: "Que veux-tu faire ?", sub: "Choisis et l'appli t'y emmène et te montre, comme une vidéo.", idioma: "Langue de l'explication", todo: "Voir toute l'appli, pas à pas", cerrar: "Fermer", atras: "Retour", sig: "Suivant", pausa: "Pause", sigue: "Reprendre", voz: "Voix", paso: "Étape {n} sur {t}", fin: "C'est fini. Si tu te perds encore, touche « Je suis perdu » ici en haut.", otra: "Voir autre chose", sinvoz: "Ce téléphone n'a pas de voix dans cette langue : lis le texte." },
    en: { tit: "I'm lost", que: "What do you want to do?", sub: "Choose and the app takes you there and shows you, like a video.", idioma: "Language of the explanation", todo: "See the whole app, step by step", cerrar: "Close", atras: "Back", sig: "Next", pausa: "Pause", sigue: "Continue", voz: "Voice", paso: "Step {n} of {t}", fin: "Done. If you get lost again, tap “I'm lost” up here.", otra: "See something else", sinvoz: "This phone has no voice in this language: read the text." },
    ar: { tit: "لقد تهت", que: "ماذا تريد أن تفعل؟", sub: "اختر، والتطبيق يأخذك إلى المكان ويشرح لك، مثل الفيديو.", idioma: "لغة الشرح", todo: "شاهد التطبيق كله، خطوة بخطوة", cerrar: "إغلاق", atras: "رجوع", sig: "التالي", pausa: "إيقاف مؤقت", sigue: "متابعة", voz: "الصوت", paso: "الخطوة {n} من {t}", fin: "انتهى. إذا تهت مرة أخرى، اضغط «لقد تهت» هنا في الأعلى.", otra: "شاهد شيئاً آخر", sinvoz: "هذا الهاتف ليس فيه صوت بهذه اللغة: اقرأ النص." },
  };

  // Cada paso: go = pantalla (hash), tab = pestaña que se abre (solo moverse), sel = dónde mirar (el primero que se vea), x = el texto.
  const NAV = (v) => `#ar-nav a[data-ar="${v}"]`;
  const TEMAS = [
    { id: "descansos", ic: "luna", t: { es: "Saber cuándo me toca descansar", ro: "Să știu când trebuie să mă odihnesc", pt: "Saber quando tenho de descansar", fr: "Savoir quand je dois me reposer", en: "Know when I have to rest", ar: "معرفة متى يجب أن أرتاح" }, pasos: [
      { go: "inicio", sel: NAV("descansos"), x: { es: "Toca «Descansos», el botón de la luna, abajo.", ro: "Apasă «Descansos», butonul cu luna, jos.", pt: "Toca em «Descansos», o botão da lua, em baixo.", fr: "Touche « Descansos », le bouton de la lune, en bas.", en: "Tap “Descansos”, the moon button at the bottom.", ar: "اضغط «Descansos»، زر القمر في الأسفل." } },
      { go: "descansos", tab: '#desc-tabs [data-tab="hoy"]', sel: "#desc-empieza, #desc-termina, #desc-hoy", x: { es: "Al empezar a trabajar, toca «Empiezo la jornada». Al parar, «Termino la jornada».", ro: "Când începi lucrul, apasă «Empiezo la jornada». Când te oprești, «Termino la jornada».", pt: "Quando começas a trabalhar, toca em «Empiezo la jornada». Quando paras, «Termino la jornada».", fr: "Quand tu commences à travailler, touche « Empiezo la jornada ». Quand tu t'arrêtes, « Termino la jornada ».", en: "When you start work, tap “Empiezo la jornada”. When you stop, “Termino la jornada”.", ar: "عندما تبدأ العمل، اضغط «Empiezo la jornada». وعندما تتوقف، «Termino la jornada»." } },
      { go: "descansos", sel: "#desc-hoy", x: { es: "Aquí, en azul, ves cuántas horas te quedan hoy y a qué hora tienes que parar.", ro: "Aici, cu albastru, vezi câte ore mai ai azi și la ce oră trebuie să te oprești.", pt: "Aqui, a azul, vês quantas horas te faltam hoje e a que horas tens de parar.", fr: "Ici, en bleu, tu vois combien d'heures il te reste aujourd'hui et à quelle heure t'arrêter.", en: "Here, in blue, you see how many hours you have left today and when you must stop.", ar: "هنا، باللون الأزرق، ترى كم ساعة بقيت لك اليوم ومتى يجب أن تتوقف." } },
      { go: "descansos", sel: "#desc-estado", x: { es: "Y aquí, en morado, tu descanso de la semana: cuándo te toca y si debes horas.", ro: "Și aici, cu mov, odihna săptămânală: când îți vine rândul și dacă datorezi ore.", pt: "E aqui, a roxo, o descanso da semana: quando te toca e se deves horas.", fr: "Et ici, en violet, ton repos de la semaine : quand il tombe et si tu dois des heures.", en: "And here, in purple, your weekly rest: when it is due and if you owe hours.", ar: "وهنا، باللون البنفسجي، راحتك الأسبوعية: متى موعدها وهل عليك ساعات." } },
      { go: "descansos", sel: '#desc-tabs [data-tab="lista"]', x: { es: "En «Lo apuntado» están tus jornadas. Ahí las cambias o las borras.", ro: "La «Lo apuntado» sunt zilele tale de lucru. Acolo le schimbi sau le ștergi.", pt: "Em «Lo apuntado» estão as tuas jornadas. Aí podes mudá-las ou apagá-las.", fr: "Dans « Lo apuntado » il y a tes journées. Tu peux les changer ou les effacer.", en: "“Lo apuntado” has your working days. You can change or delete them there.", ar: "في «Lo apuntado» توجد أيام عملك. هناك تغيّرها أو تحذفها." } },
    ] },
    { id: "ganancias", ic: "euro", t: { es: "Apuntar lo que gano", ro: "Să notez cât câștig", pt: "Apontar o que ganho", fr: "Noter ce que je gagne", en: "Write down what I earn", ar: "تسجيل ما أكسبه" }, pasos: [
      { go: "inicio", sel: NAV("ganancias"), x: { es: "Toca el botón redondo del centro, «Incentivos».", ro: "Apasă butonul rotund din mijloc, «Incentivos».", pt: "Toca no botão redondo do meio, «Incentivos».", fr: "Touche le bouton rond du milieu, « Incentivos ».", en: "Tap the round button in the middle, “Incentivos”.", ar: "اضغط الزر الدائري في الوسط، «Incentivos»." } },
      { go: "ganancias", tab: '[data-gtab="dia"]', sel: "#gan-tira", x: { es: "Arriba ves lo ganado hoy, esta semana y este mes. Lo verde es dinero que has ganado.", ro: "Sus vezi cât ai câștigat azi, săptămâna aceasta și luna aceasta. Verdele e banii câștigați.", pt: "Em cima vês o que ganhaste hoje, esta semana e este mês. O verde é dinheiro ganho.", fr: "En haut, ce que tu as gagné aujourd'hui, cette semaine et ce mois. Le vert, c'est l'argent gagné.", en: "At the top you see what you earned today, this week and this month. Green means money earned.", ar: "في الأعلى ترى ما كسبته اليوم وهذا الأسبوع وهذا الشهر. اللون الأخضر هو المال الذي كسبته." } },
      { go: "ganancias", sel: "#gan-dia .gan-grupo, #gan-dia .gan-indice", x: { es: "Marca lo que has hecho hoy: dietas, suplementos y pluses. Si no lo ves, usa el buscador.", ro: "Bifează ce ai făcut azi: diurne, suplimente și sporuri. Dacă nu găsești, folosește căutarea.", pt: "Marca o que fizeste hoje: ajudas de custo, suplementos e prémios. Se não vês, usa a pesquisa.", fr: "Coche ce que tu as fait aujourd'hui : indemnités, suppléments et primes. Sinon, utilise la recherche.", en: "Tick what you did today: allowances, supplements and bonuses. If you can't see it, use the search.", ar: "ضع علامة على ما فعلته اليوم: البدلات والإضافات والعلاوات. إذا لم تجده، استعمل البحث." } },
      { go: "ganancias", sel: "#gan-dia .gan-total", x: { es: "El total del día, como un billete. Se suma solo.", ro: "Totalul zilei, ca o bancnotă. Se adună singur.", pt: "O total do dia, como uma nota. Soma-se sozinho.", fr: "Le total du jour, comme un billet. Il s'additionne tout seul.", en: "The day's total, like a banknote. It adds up by itself.", ar: "مجموع اليوم، مثل ورقة نقدية. يُجمع وحده." } },
      { go: "ganancias", sel: "#gan-libre", x: { es: "Si no has trabajado, toca el botón naranja «Marcar este día como libre».", ro: "Dacă n-ai lucrat, apasă butonul portocaliu «Marcar este día como libre».", pt: "Se não trabalhaste, toca no botão laranja «Marcar este día como libre».", fr: "Si tu n'as pas travaillé, touche le bouton orange « Marcar este día como libre ».", en: "If you did not work, tap the orange button “Marcar este día como libre”.", ar: "إذا لم تعمل، اضغط الزر البرتقالي «Marcar este día como libre»." } },
      { go: "ganancias", sel: '[data-gtab="semana"]', x: { es: "En «Semana» y «Mes» ves lo que llevas y guardas el PDF.", ro: "La «Semana» și «Mes» vezi cât ai strâns și salvezi PDF-ul.", pt: "Em «Semana» e «Mes» vês o que levas e guardas o PDF.", fr: "Dans « Semana » et « Mes », tu vois ton cumul et tu enregistres le PDF.", en: "In “Semana” and “Mes” you see your totals and save the PDF.", ar: "في «Semana» و«Mes» ترى ما جمعته وتحفظ ملف PDF." } },
    ] },
    { id: "registro", ic: "reloj", t: { es: "Apuntar en el Registro (como el tacógrafo)", ro: "Să notez în Registru (ca tahograful)", pt: "Apontar no Registo (como o tacógrafo)", fr: "Noter dans le Registre (comme le tachygraphe)", en: "Use the Log (like the tachograph)", ar: "التسجيل في السجل (مثل التاكوغراف)" }, pasos: [
      { go: "inicio", sel: '.ar-atajos a[href="#registro"]', x: { es: "En Inicio, toca «Registro del conductor».", ro: "La Inicio, apasă «Registro del conductor».", pt: "No Início, toca em «Registro del conductor».", fr: "Sur l'accueil, touche « Registro del conductor ».", en: "On the home screen, tap “Registro del conductor”.", ar: "في الصفحة الرئيسية، اضغط «Registro del conductor»." } },
      { go: "registro", sel: "#rg-botones", x: { es: "Toca lo que vas a hacer: Conducción, Carga, Descarga, Otros trabajos o Disponibilidad. Cada uno tiene su color.", ro: "Apasă ce vei face: Conducere, Încărcare, Descărcare, Alte lucrări sau Disponibilitate. Fiecare are culoarea lui.", pt: "Toca no que vais fazer: Condução, Carga, Descarga, Outros trabalhos ou Disponibilidade. Cada um tem a sua cor.", fr: "Touche ce que tu vas faire : Conduite, Chargement, Déchargement, Autres travaux ou Disponibilité. Chacun a sa couleur.", en: "Tap what you are going to do: Driving, Loading, Unloading, Other work or Availability. Each has its colour.", ar: "اضغط ما ستفعله: قيادة، تحميل، تفريغ، أعمال أخرى أو جاهزية. لكل واحد لونه." } },
      { go: "registro", sel: "#rg-botones", x: { es: "Antes de cambiar, la app pregunta «¿Empiezas…?». Toca «Sí, empezar». Así no se cambia sin querer.", ro: "Înainte să schimbe, aplicația întreabă «Începi…?». Apasă «Da, încep». Așa nu se schimbă din greșeală.", pt: "Antes de mudar, a app pergunta «Começas…?». Toca em «Sí, empezar». Assim não muda sem querer.", fr: "Avant de changer, l'appli demande « Tu commences… ? ». Touche « Sí, empezar ». Ainsi rien ne change par erreur.", en: "Before changing, the app asks “Are you starting…?”. Tap “Sí, empezar”. So nothing changes by mistake.", ar: "قبل التغيير، يسألك التطبيق «هل تبدأ…؟». اضغط «Sí, empezar». هكذا لا يتغير شيء بالخطأ." } },
      { go: "registro", sel: "#rg-ahora", x: { es: "Aquí ves lo que haces ahora y el tiempo que llevas.", ro: "Aici vezi ce faci acum și cât timp a trecut.", pt: "Aqui vês o que estás a fazer agora e há quanto tempo.", fr: "Ici, tu vois ce que tu fais maintenant et depuis combien de temps.", en: "Here you see what you are doing now and for how long.", ar: "هنا ترى ما تفعله الآن ومنذ متى." } },
      { go: "registro", sel: "#rg-apuntado", x: { es: "En «Lo apuntado» borras o apuntas a mano. Si te equivocas, «Deshacer» vuelve atrás varias veces.", ro: "La «Lo apuntado» ștergi sau notezi de mână. Dacă greșești, «Deshacer» te duce înapoi de mai multe ori.", pt: "Em «Lo apuntado» apagas ou apontas à mão. Se te enganares, «Deshacer» volta atrás várias vezes.", fr: "Dans « Lo apuntado », tu effaces ou notes à la main. En cas d'erreur, « Deshacer » revient en arrière plusieurs fois.", en: "In “Lo apuntado” you delete or add by hand. If you make a mistake, “Deshacer” goes back several steps.", ar: "في «Lo apuntado» تحذف أو تسجل يدوياً. إذا أخطأت، «Deshacer» يرجع عدة خطوات." } },
    ] },
    { id: "aparcar", ic: "aparca", t: { es: "Buscar dónde aparcar", ro: "Să caut unde să parchez", pt: "Procurar onde estacionar", fr: "Chercher où me garer", en: "Find where to park", ar: "البحث عن مكان للتوقف" }, pasos: [
      { go: "inicio", sel: NAV("aparcar"), x: { es: "Toca «Aparcar», abajo.", ro: "Apasă «Aparcar», jos.", pt: "Toca em «Aparcar», em baixo.", fr: "Touche « Aparcar », en bas.", en: "Tap “Aparcar” at the bottom.", ar: "اضغط «Aparcar» في الأسفل." } },
      { go: "aparcar", sel: "#apc-desde", x: { es: "Escribe de dónde sales. Si lo dejas vacío, es donde estás ahora.", ro: "Scrie de unde pleci. Dacă lași gol, e locul unde ești acum.", pt: "Escreve de onde sais. Se deixares vazio, é onde estás agora.", fr: "Écris d'où tu pars. Si tu laisses vide, c'est là où tu es.", en: "Type where you leave from. If you leave it empty, it is where you are now.", ar: "اكتب من أين تنطلق. إذا تركته فارغاً، فهو مكانك الحالي." } },
      { go: "aparcar", sel: "#apc-hasta", x: { es: "Y adónde vas.", ro: "Și unde mergi.", pt: "E para onde vais.", fr: "Et où tu vas.", en: "And where you are going.", ar: "وإلى أين تذهب." } },
      { go: "aparcar", sel: "#apc-buscar", x: { es: "Toca este botón y verás dónde parar por el camino.", ro: "Apasă acest buton și vei vedea unde poți opri pe drum.", pt: "Toca neste botão e verás onde parar pelo caminho.", fr: "Touche ce bouton et tu verras où t'arrêter en route.", en: "Tap this button and you will see where to stop on the way.", ar: "اضغط هذا الزر وسترى أين تتوقف في الطريق." } },
    ] },
    { id: "mas", ic: "apps", t: { es: "Encontrar otra herramienta", ro: "Să găsesc altă unealtă", pt: "Encontrar outra ferramenta", fr: "Trouver un autre outil", en: "Find another tool", ar: "إيجاد أداة أخرى" }, pasos: [
      { go: "inicio", sel: NAV("mas"), x: { es: "Todo lo demás está en «Más», abajo a la derecha.", ro: "Tot restul e la «Más», jos în dreapta.", pt: "Todo o resto está em «Más», em baixo à direita.", fr: "Tout le reste est dans « Más », en bas à droite.", en: "Everything else is in “Más”, bottom right.", ar: "كل الباقي في «Más»، في الأسفل." } },
      { go: "mas", sel: "#ar-busca", x: { es: "Escribe lo que buscas: multas, gálibos, nómina…", ro: "Scrie ce cauți: amenzi, gabarite, fluturaș…", pt: "Escreve o que procuras: multas, alturas, recibo…", fr: "Écris ce que tu cherches : amendes, gabarits, fiche de paie…", en: "Type what you are looking for: fines, clearances, payslip…", ar: "اكتب ما تبحث عنه: مخالفات، ارتفاعات، كشف الراتب…" } },
      { go: "mas", sel: "#ar-grupos", x: { es: "O mira los grupos: cada herramienta dice para qué sirve.", ro: "Sau uită-te la grupuri: fiecare unealtă spune la ce folosește.", pt: "Ou vê os grupos: cada ferramenta diz para que serve.", fr: "Ou regarde les groupes : chaque outil dit à quoi il sert.", en: "Or look at the groups: each tool says what it is for.", ar: "أو انظر إلى المجموعات: كل أداة تقول ما فائدتها." } },
    ] },
    { id: "ver", ic: "grande", t: { es: "Ver la letra más grande o la pantalla oscura", ro: "Litere mai mari sau ecran întunecat", pt: "Letra maior ou ecrã escuro", fr: "Texte plus grand ou écran sombre", en: "Bigger text or a dark screen", ar: "خط أكبر أو شاشة داكنة" }, pasos: [
      { sel: "[data-ar-letra]", x: { es: "«Letra» hace la letra más grande. Tócalo otra vez para más grande todavía.", ro: "«Letra» mărește literele. Apasă din nou pentru și mai mari.", pt: "«Letra» aumenta a letra. Toca outra vez para ainda maior.", fr: "« Letra » agrandit le texte. Touche encore pour plus grand.", en: "“Letra” makes the text bigger. Tap again for even bigger.", ar: "«Letra» يكبّر الخط. اضغط مرة أخرى لتكبيره أكثر." } },
      { sel: "[data-ar-tema]", x: { es: "«Oscuro» pone la pantalla oscura, para la noche. «Claro» la vuelve clara.", ro: "«Oscuro» face ecranul întunecat, pentru noapte. «Claro» îl face luminos.", pt: "«Oscuro» põe o ecrã escuro, para a noite. «Claro» volta a pô-lo claro.", fr: "« Oscuro » met l'écran en sombre, pour la nuit. « Claro » le remet clair.", en: "“Oscuro” makes the screen dark, for the night. “Claro” makes it light again.", ar: "«Oscuro» يجعل الشاشة داكنة، لليل. «Claro» يعيدها فاتحة." } },
      { sel: "[data-ar-contraste]", x: { es: "«Contraste» marca más los colores, si no ves bien.", ro: "«Contraste» face culorile mai puternice, dacă nu vezi bine.", pt: "«Contraste» marca mais as cores, se não vês bem.", fr: "« Contraste » renforce les couleurs, si tu vois mal.", en: "“Contraste” makes the colours stronger, if you can't see well.", ar: "«Contraste» يقوّي الألوان، إذا كنت لا ترى جيداً." } },
    ] },
    { id: "datos", ic: "copia", t: { es: "Guardar mis datos o cambiar de móvil", ro: "Să-mi salvez datele sau să schimb telefonul", pt: "Guardar os meus dados ou mudar de telemóvel", fr: "Sauver mes données ou changer de téléphone", en: "Save my data or change phone", ar: "حفظ بياناتي أو تغيير الهاتف" }, pasos: [
      { go: "mas", sel: "#cab-app, [data-mudanza]", x: { es: "Lo que apuntas está solo en este móvil. En «Mis datos» haces una copia en un archivo.", ro: "Ce notezi e doar pe acest telefon. La «Mis datos» faci o copie într-un fișier.", pt: "O que apontas está só neste telemóvel. Em «Mis datos» fazes uma cópia num ficheiro.", fr: "Ce que tu notes reste sur ce téléphone. Dans « Mis datos », tu fais une copie dans un fichier.", en: "What you write down is only on this phone. In “Mis datos” you make a copy in a file.", ar: "ما تسجله موجود فقط في هذا الهاتف. في «Mis datos» تصنع نسخة في ملف." } },
      { go: "mas", sel: "#cab-app, [data-mudanza]", x: { es: "Si cambias de móvil, en el nuevo vuelves a «Mis datos» y traes la copia.", ro: "Dacă schimbi telefonul, pe cel nou intri iar la «Mis datos» și aduci copia.", pt: "Se mudares de telemóvel, no novo voltas a «Mis datos» e trazes a cópia.", fr: "Si tu changes de téléphone, sur le nouveau, retourne dans « Mis datos » et récupère la copie.", en: "If you change phone, open “Mis datos” on the new one and bring the copy back.", ar: "إذا غيّرت الهاتف، افتح «Mis datos» في الجديد واسترجع النسخة." } },
    ] },
  ];
  const INICIO_TODO = { go: "inicio", sel: "#ar-perdido", x: { es: "Si te pierdes, toca siempre «Me he perdido», aquí arriba. Vamos a ver la app entera.", ro: "Dacă te pierzi, apasă mereu «M-am pierdut», aici sus. Hai să vedem toată aplicația.", pt: "Se te perderes, toca sempre em «Estou perdido», aqui em cima. Vamos ver a app toda.", fr: "Si tu te perds, touche toujours « Je suis perdu », ici en haut. On va voir toute l'appli.", en: "If you get lost, always tap “I'm lost” up here. Let's see the whole app.", ar: "إذا تهت، اضغط دائماً «لقد تهت» هنا في الأعلى. لنشاهد التطبيق كله." } };

  // ---------- Estado ----------
  let lang = lee("ccoo-tut-idioma", "") || (() => { try { const m = typeof miIdioma === "function" ? miIdioma() : ""; return UI[m] ? m : "es"; } catch (_) { return "es"; } })();
  if (!UI[lang]) lang = "es";
  let voz = lee("ccoo-tut-voz", "1") === "1";
  let pasos = [], i = 0, parado = false, temporizador = 0, seguro = 0, menu = null, capa = null, dedoXY = null;
  const u = () => UI[lang];
  const txt = (o) => (o && (o[lang] || o.es)) || "";
  const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Voz (la del propio móvil: gratis y sin internet) ----------
  const hayVoz = () => "speechSynthesis" in window && typeof SpeechSynthesisUtterance === "function";
  const vozDe = () => { if (!hayVoz()) return null; const bcp = IDIOMAS.find(x => x[0] === lang)[2]; const vs = speechSynthesis.getVoices() || []; return vs.find(v => v.lang === bcp) || vs.find(v => (v.lang || "").toLowerCase().startsWith(lang)) || null; };
  const calla = () => { try { if (hayVoz()) speechSynthesis.cancel(); } catch (_) { /* nada */ } };
  function habla(t, alAcabar) {
    calla();
    const v = voz && vozDe();
    if (!v) return false;
    try { const ut = new SpeechSynthesisUtterance(t); ut.voice = v; ut.lang = v.lang; ut.rate = 0.92; ut.onend = alAcabar; speechSynthesis.speak(ut); return true; } catch (_) { return false; }
  }

  // ---------- Menú «¿Qué quieres hacer?» ----------
  function abreMenu() {
    cierraCapa();
    if (menu) menu.remove();
    menu = document.createElement("div");
    menu.className = "tut-menu-fondo";
    pintaMenu();
    document.body.append(menu);
    document.body.classList.add("tut-abierto");
    fondoInerte(true);
    const p = menu.querySelector(".tut-tema"); if (p) p.focus();
  }
  function pintaMenu() {
    const ar = lang === "ar";
    menu.innerHTML = `<div class="tut-menu" role="dialog" aria-modal="true" aria-labelledby="tut-tit" lang="${lang}" dir="${ar ? "rtl" : "ltr"}">
      <div class="tut-menu-cab"><span class="tut-menu-ic">${ico("pregunta")}</span><h2 id="tut-tit">${ec(u().tit)}</h2><button type="button" class="tut-x" data-tut="cerrar" aria-label="${ec(u().cerrar)}">${ico("cerrar")}</button></div>
      <p class="tut-idi-tit">${ico("idioma", "p")}<span>${ec(u().idioma)}</span></p>
      <div class="tut-idiomas" role="group" aria-label="${ec(u().idioma)}">${IDIOMAS.map(([k, n]) => `<button type="button" data-tut-idioma="${k}" lang="${k}" aria-pressed="${k === lang}"${k === "ar" ? ' dir="rtl"' : ""}>${ec(n)}</button>`).join("")}</div>
      <h3 class="tut-que">${ec(u().que)}</h3><p class="tut-sub">${ec(u().sub)}</p>
      <div class="tut-temas">
        <button type="button" class="tut-tema tut-todo" data-tut-tema="todo"><span class="tut-tema-ic">${ico("siguiente")}</span><b>${ec(u().todo)}</b></button>
        ${TEMAS.map(t => `<button type="button" class="tut-tema" data-tut-tema="${t.id}"><span class="tut-tema-ic">${ico(t.ic)}</span><b>${ec(txt(t.t))}</b>${ico(ar ? "izq" : "der", "p")}</button>`).join("")}
      </div></div>`;
  }
  // Mientras está el menú, lo de detrás no se puede tocar ni recorrer con el teclado
  const FONDO = ["principal", "ar-nav", "ar-barra"];
  const fondoInerte = (si) => FONDO.forEach(id => { const el = document.getElementById(id); if (el) el.inert = !!si; });
  function cierraMenu() { if (menu) { menu.remove(); menu = null; } fondoInerte(false); if (!capa) document.body.classList.remove("tut-abierto"); }

  // ---------- El «vídeo»: luz, dedo y texto ----------
  function empieza(id) {
    pasos = id === "todo" ? [INICIO_TODO, ...TEMAS.flatMap(t => t.pasos)] : (TEMAS.find(t => t.id === id) || TEMAS[0]).pasos;
    i = 0; parado = false; dedoXY = null;
    cierraMenu();
    capa = document.createElement("div");
    capa.className = "tut-capa";
    capa.innerHTML = `<div class="tut-luz" aria-hidden="true"></div><div class="tut-dedo" aria-hidden="true"><i></i></div>
      <div class="tut-caja" role="region" aria-live="polite">
        <div class="tut-prog" aria-hidden="true"></div>
        <p class="tut-paso"></p><p class="tut-txt"></p><p class="tut-aviso" hidden></p>
        <div class="tut-ctl">
          <button type="button" class="tut-b" data-tut="atras">${ico("izq")}<span></span></button>
          <button type="button" class="tut-b tut-pp" data-tut="pausa">${ico("parar")}<span></span></button>
          <button type="button" class="tut-b tut-sig" data-tut="sig">${ico("der")}<span></span></button>
          <button type="button" class="tut-b tut-voz" data-tut="voz" aria-pressed="${voz}"><span class="tut-voz-ic" aria-hidden="true"></span><span></span></button>
          <button type="button" class="tut-b" data-tut="cerrar">${ico("cerrar")}<span></span></button>
        </div></div>`;
    document.body.append(capa);
    document.body.classList.add("tut-abierto");
    addEventListener("scroll", recoloca, { passive: true }); addEventListener("resize", recoloca);
    muestra();
  }
  function cierraCapa() {
    clearTimeout(temporizador); clearTimeout(seguro); calla();
    removeEventListener("scroll", recoloca); removeEventListener("resize", recoloca);
    if (capa) { capa.remove(); capa = null; }
    if (!menu) document.body.classList.remove("tut-abierto");
  }
  const visible = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden"; };
  const busca = (sel) => { if (!sel) return null; for (const s of sel.split(",")) { const el = [...document.querySelectorAll(s.trim())].find(visible); if (el) return el; } return null; };
  let actual = null;
  function muestra() {
    if (!capa) return;
    clearTimeout(temporizador); clearTimeout(seguro); calla();
    const p = pasos[i]; if (!p) return fin();
    const ar = lang === "ar";
    const caja = capa.querySelector(".tut-caja"); caja.setAttribute("lang", lang); caja.setAttribute("dir", ar ? "rtl" : "ltr");
    capa.querySelector(".tut-prog").innerHTML = pasos.map((_, k) => `<i class="${k < i ? "ya" : k === i ? "ahora" : ""}"></i>`).join("");
    capa.querySelector(".tut-paso").textContent = u().paso.replace("{n}", i + 1).replace("{t}", pasos.length);
    capa.querySelector(".tut-txt").textContent = txt(p.x);
    const et = (q, s) => { const b = capa.querySelector(`[data-tut="${q}"]`); b.querySelector("span:last-child").textContent = s; b.setAttribute("aria-label", s); };
    et("atras", u().atras); et("sig", u().sig); et("pausa", parado ? u().sigue : u().pausa); et("voz", u().voz); et("cerrar", u().cerrar);
    capa.querySelector('[data-tut="atras"]').disabled = i === 0;
    capa.querySelector('[data-tut="pausa"]').innerHTML = `${ico(parado ? "siguiente" : "parar")}<span>${ec(parado ? u().sigue : u().pausa)}</span>`;
    capa.querySelector('[data-tut="voz"]').setAttribute("aria-pressed", String(voz));
    const av = capa.querySelector(".tut-aviso"); av.hidden = !(voz && hayVoz() && !vozDe()); av.textContent = u().sinvoz;
    // Moverse: pantalla y pestaña (solo navegar; nunca se pulsa nada que guarde o borre)
    const ir = p.go && location.hash.replace("#", "") !== p.go;
    if (ir) location.replace("#" + p.go); // sin llenar el historial: «Atrás» del móvil no recorre los pasos
    setTimeout(() => {
      if (!capa || pasos[i] !== p) return;
      if (p.tab) { const t = document.querySelector(p.tab); if (t && visible(t) && t.getAttribute("aria-selected") !== "true" && !t.classList.contains("activa")) t.click(); }
      setTimeout(() => {
        if (!capa || pasos[i] !== p) return;
        actual = busca(p.sel);
        if (actual) {
          const r = actual.getBoundingClientRect(), fija = getComputedStyle(actual.closest(".ar-barra, .ar-nav") || document.body).position;
          if (!(fija === "fixed" || fija === "sticky")) { const y = r.top + scrollY - Math.max(70, innerHeight * 0.22); window.scrollTo({ top: Math.max(0, y), behavior: quieto() ? "auto" : "smooth" }); }
        }
        setTimeout(() => { if (!capa || pasos[i] !== p) return; recoloca(); toca(); arrancaReloj(p); }, quieto() ? 50 : 450);
      }, p.tab ? 250 : 0);
    }, ir ? 450 : 30);
  }
  function recoloca() {
    if (!capa) return;
    const luz = capa.querySelector(".tut-luz"), dedo = capa.querySelector(".tut-dedo");
    if (!actual || !visible(actual)) { luz.hidden = true; dedo.hidden = true; return; }
    const r = actual.getBoundingClientRect(), m = 6;
    luz.hidden = false; dedo.hidden = false;
    Object.assign(luz.style, { left: r.left - m + "px", top: r.top - m + "px", width: r.width + 2 * m + "px", height: r.height + 2 * m + "px" });
    const x = r.left + Math.min(r.width / 2, 60), y = r.top + Math.min(r.height / 2, 40);
    dedo.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    dedoXY = [x, y];
  }
  function toca() { if (!capa) return; const d = capa.querySelector(".tut-dedo"); d.classList.remove("toca"); void d.offsetWidth; d.classList.add("toca"); }
  function arrancaReloj(p) {
    if (parado || !capa) return;
    const t = txt(p.x), est = 2200 + t.length * 70;
    const sigue = () => { if (!parado && capa && pasos[i] === p) { i++; muestra(); } };
    const hablando = habla(t, () => { if (!capa || pasos[i] !== p || parado) return; clearTimeout(seguro); temporizador = setTimeout(sigue, 1100); });
    if (hablando) seguro = setTimeout(sigue, est * 2.5); else temporizador = setTimeout(sigue, est);
  }
  function fin() {
    clearTimeout(temporizador); calla();
    const caja = capa && capa.querySelector(".tut-caja"); if (!caja) return;
    capa.querySelector(".tut-luz").hidden = true; capa.querySelector(".tut-dedo").hidden = true;
    actual = null;
    capa.querySelector(".tut-paso").textContent = "";
    capa.querySelector(".tut-txt").textContent = u().fin;
    capa.querySelector(".tut-prog").innerHTML = pasos.map(() => '<i class="ya"></i>').join("");
    capa.querySelector(".tut-ctl").innerHTML = `<button type="button" class="tut-b tut-otra" data-tut="otra">${ico("pregunta")}<span>${ec(u().otra)}</span></button><button type="button" class="tut-b" data-tut="cerrar">${ico("cerrar")}<span>${ec(u().cerrar)}</span></button>`;
    habla(u().fin, () => {});
    const o = capa.querySelector('[data-tut="otra"]'); if (o) o.focus();
  }

  // ---------- Botones ----------
  btn.addEventListener("click", abreMenu);
  document.addEventListener("click", (e) => {
    const idi = e.target.closest("[data-tut-idioma]"), tema = e.target.closest("[data-tut-tema]"), b = e.target.closest("[data-tut]");
    if (idi) { lang = idi.dataset.tutIdioma; pon("ccoo-tut-idioma", lang); pintaMenu(); const x = menu.querySelector(`[data-tut-idioma="${lang}"]`); if (x) x.focus(); return; }
    if (tema) { empieza(tema.dataset.tutTema); return; }
    if (!b) { if (menu && e.target === menu) cierraMenu(); return; }
    const q = b.dataset.tut;
    if (q === "cerrar") { cierraMenu(); cierraCapa(); btn.focus(); }
    else if (q === "otra") { abreMenu(); }
    else if (q === "sig") { parado = false; i = Math.min(i + 1, pasos.length); muestra(); }
    else if (q === "atras") { parado = false; i = Math.max(0, i - 1); muestra(); }
    else if (q === "pausa") { parado = !parado; if (parado) { clearTimeout(temporizador); clearTimeout(seguro); calla(); muestra(); clearTimeout(temporizador); } else muestra(); }
    else if (q === "voz") { voz = !voz; pon("ccoo-tut-voz", voz ? "1" : "0"); if (!voz) calla(); muestra(); }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && (menu || capa)) { cierraMenu(); cierraCapa(); btn.focus(); } });
  if (hayVoz()) { try { speechSynthesis.getVoices(); speechSynthesis.addEventListener("voiceschanged", () => {}); } catch (_) { /* nada */ } }
  // Para la prueba automática: abrir un tema sin tocar el menú
  window.MeHePerdido = { abre: abreMenu, empieza, cierra: () => { cierraMenu(); cierraCapa(); } };
})();
