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
    es: { ver: "Ver el vídeo: cómo se usa", tit: "Me he perdido", que: "¿Qué quieres hacer?", sub: "Elige y la app te lleva y te lo enseña, como en un vídeo.", idioma: "Idioma de la explicación", todo: "Vídeo general: qué hace cada cosa", cerrar: "Cerrar", atras: "Atrás", sig: "Siguiente", pausa: "Pausa", sigue: "Seguir", voz: "Voz", paso: "Paso {n} de {t}", fin: "Ya está. Si te vuelves a perder, toca «Me he perdido» aquí arriba.", otra: "Ver otra cosa", sinvoz: "Este móvil no tiene voz en este idioma: lee el texto." },
    ro: { ver: "Vezi videoclipul: cum se folosește", tit: "M-am pierdut", que: "Ce vrei să faci?", sub: "Alege și aplicația te duce acolo și îți arată, ca într-un video.", idioma: "Limba explicației", todo: "Video general: ce face fiecare parte", cerrar: "Închide", atras: "Înapoi", sig: "Înainte", pausa: "Pauză", sigue: "Continuă", voz: "Voce", paso: "Pasul {n} din {t}", fin: "Gata. Dacă te pierzi din nou, apasă «M-am pierdut» aici sus.", otra: "Vezi altceva", sinvoz: "Telefonul nu are voce în această limbă: citește textul." },
    pt: { ver: "Ver o vídeo: como se usa", tit: "Estou perdido", que: "O que queres fazer?", sub: "Escolhe e a app leva-te lá e mostra-te, como num vídeo.", idioma: "Língua da explicação", todo: "Vídeo geral: o que faz cada coisa", cerrar: "Fechar", atras: "Voltar", sig: "Seguinte", pausa: "Pausa", sigue: "Continuar", voz: "Voz", paso: "Passo {n} de {t}", fin: "Pronto. Se te perderes outra vez, toca «Estou perdido» aqui em cima.", otra: "Ver outra coisa", sinvoz: "Este telemóvel não tem voz nesta língua: lê o texto." },
    fr: { ver: "Voir la vidéo : comment ça marche", tit: "Je suis perdu", que: "Que veux-tu faire ?", sub: "Choisis et l'appli t'y emmène et te montre, comme une vidéo.", idioma: "Langue de l'explication", todo: "Vidéo générale : à quoi sert chaque partie", cerrar: "Fermer", atras: "Retour", sig: "Suivant", pausa: "Pause", sigue: "Reprendre", voz: "Voix", paso: "Étape {n} sur {t}", fin: "C'est fini. Si tu te perds encore, touche « Je suis perdu » ici en haut.", otra: "Voir autre chose", sinvoz: "Ce téléphone n'a pas de voix dans cette langue : lis le texte." },
    en: { ver: "Watch the video: how it works", tit: "I'm lost", que: "What do you want to do?", sub: "Choose and the app takes you there and shows you, like a video.", idioma: "Language of the explanation", todo: "Overview video: what each part does", cerrar: "Close", atras: "Back", sig: "Next", pausa: "Pause", sigue: "Continue", voz: "Voice", paso: "Step {n} of {t}", fin: "Done. If you get lost again, tap “I'm lost” up here.", otra: "See something else", sinvoz: "This phone has no voice in this language: read the text." },
    ar: { ver: "شاهد الفيديو: كيف يُستخدم", tit: "لقد تهت", que: "ماذا تريد أن تفعل؟", sub: "اختر، والتطبيق يأخذك إلى المكان ويشرح لك، مثل الفيديو.", idioma: "لغة الشرح", todo: "فيديو عام: ماذا يفعل كل جزء", cerrar: "إغلاق", atras: "رجوع", sig: "التالي", pausa: "إيقاف مؤقت", sigue: "متابعة", voz: "الصوت", paso: "الخطوة {n} من {t}", fin: "انتهى. إذا تهت مرة أخرى، اضغط «لقد تهت» هنا في الأعلى.", otra: "شاهد شيئاً آخر", sinvoz: "هذا الهاتف ليس فيه صوت بهذه اللغة: اقرأ النص." },
  };

  // Cada paso: go = pantalla (hash), tab = pestaña que se abre (solo moverse), sel = dónde mirar (el primero que se vea), x = el texto,
  // op = se salta si en este móvil no sale (p. ej. los avisos, si el móvil no los admite).
  const NAV = (v) => `#ar-nav a[data-ar="${v}"]`;
  const TEMAS = [
    { id: "descansos", ic: "luna", t: { es: "Saber cuándo me toca descansar", ro: "Să știu când trebuie să mă odihnesc", pt: "Saber quando tenho de descansar", fr: "Savoir quand je dois me reposer", en: "Know when I have to rest", ar: "معرفة متى يجب أن أرتاح" }, pasos: [
      { go: "inicio", sel: NAV("descansos"), x: { es: "Toca «Descansos», el botón de la luna, abajo.", ro: "Apasă «Descansos», butonul cu luna, jos.", pt: "Toca em «Descansos», o botão da lua, em baixo.", fr: "Touche « Descansos », le bouton de la lune, en bas.", en: "Tap “Descansos”, the moon button at the bottom.", ar: "اضغط «Descansos»، زر القمر في الأسفل." } },
      { go: "descansos", tab: '#desc-tabs [data-tab="hoy"]', sel: "#desc-empieza, #desc-termina, #desc-hoy", x: { es: "Al empezar a trabajar, toca «Empiezo la jornada». Al parar, «Termino la jornada».", ro: "Când începi lucrul, apasă «Empiezo la jornada». Când te oprești, «Termino la jornada».", pt: "Quando começas a trabalhar, toca em «Empiezo la jornada». Quando paras, «Termino la jornada».", fr: "Quand tu commences à travailler, touche « Empiezo la jornada ». Quand tu t'arrêtes, « Termino la jornada ».", en: "When you start work, tap “Empiezo la jornada”. When you stop, “Termino la jornada”.", ar: "عندما تبدأ العمل، اضغط «Empiezo la jornada». وعندما تتوقف، «Termino la jornada»." } },
      { go: "descansos", tab: '#desc-tabs [data-tab="hoy"]', sel: "#desc-hoy", x: { es: "Aquí, en azul, ves cuántas horas te quedan hoy y a qué hora tienes que parar.", ro: "Aici, cu albastru, vezi câte ore mai ai azi și la ce oră trebuie să te oprești.", pt: "Aqui, a azul, vês quantas horas te faltam hoje e a que horas tens de parar.", fr: "Ici, en bleu, tu vois combien d'heures il te reste aujourd'hui et à quelle heure t'arrêter.", en: "Here, in blue, you see how many hours you have left today and when you must stop.", ar: "هنا، باللون الأزرق، ترى كم ساعة بقيت لك اليوم ومتى يجب أن تتوقف." } },
      { go: "descansos", tab: '#desc-tabs [data-tab="hoy"]', sel: "#desc-estado", x: { es: "Y aquí, en morado, tu descanso de la semana: cuándo te toca y si debes horas.", ro: "Și aici, cu mov, odihna săptămânală: când îți vine rândul și dacă datorezi ore.", pt: "E aqui, a roxo, o descanso da semana: quando te toca e se deves horas.", fr: "Et ici, en violet, ton repos de la semaine : quand il tombe et si tu dois des heures.", en: "And here, in purple, your weekly rest: when it is due and if you owe hours.", ar: "وهنا، باللون البنفسجي، راحتك الأسبوعية: متى موعدها وهل عليك ساعات." } },
      { go: "descansos", sel: '#desc-tabs [data-tab="lista"]', x: { es: "En «Lo apuntado» están tus jornadas. Ahí las cambias o las borras.", ro: "La «Lo apuntado» sunt zilele tale de lucru. Acolo le schimbi sau le ștergi.", pt: "Em «Lo apuntado» estão as tuas jornadas. Aí podes mudá-las ou apagá-las.", fr: "Dans « Lo apuntado » il y a tes journées. Tu peux les changer ou les effacer.", en: "“Lo apuntado” has your working days. You can change or delete them there.", ar: "في «Lo apuntado» توجد أيام عملك. هناك تغيّرها أو تحذفها." } },
      { go: "descansos", sel: '#desc-tabs [data-tab="apuntar"]', x: { es: "¿Se te olvidó tocar el botón? En «Apuntar» pones a mano una jornada o un descanso de otro día.", ro: "Ai uitat să apeși butonul? La «Apuntar» notezi de mână o zi de lucru sau o odihnă din altă zi.", pt: "Esqueceste-te de tocar no botão? Em «Apuntar» apontas à mão uma jornada ou um descanso de outro dia.", fr: "Tu as oublié de toucher le bouton ? Dans « Apuntar », tu notes à la main une journée ou un repos d'un autre jour.", en: "Forgot to tap the button? In “Apuntar” you add a working day or a rest from another day by hand.", ar: "نسيت أن تضغط الزر؟ في «Apuntar» تسجل يدوياً يوم عمل أو راحة من يوم آخر." } },
      { go: "descansos", tab: '#desc-tabs [data-tab="lista"]', sel: '#desc-vistas, #desc-lista, #desc-dia', x: { es: "Aquí eliges cómo verlo y tocas un día para ver lo que apuntaste.", ro: "Aici alegi cum să vezi și apeși pe o zi ca să vezi ce ai notat.", pt: "Aqui escolhes como ver e tocas num dia para ver o que apontaste.", fr: "Ici, tu choisis comment voir et tu touches un jour pour voir ce que tu as noté.", en: "Here you choose how to see it and tap a day to see what you wrote down.", ar: "هنا تختار طريقة العرض وتضغط على يوم لترى ما سجلته." } },
      { go: "descansos", tab: '#desc-tabs [data-tab="lista"]', sel: '#desc-copia', x: { es: "«Guardar una copia (PDF)» te hace un papel con todo, para guardarlo o enseñarlo.", ro: "«Guardar una copia (PDF)» îți face o foaie cu tot, ca s-o păstrezi sau s-o arăți.", pt: "«Guardar una copia (PDF)» faz-te um papel com tudo, para guardar ou mostrar.", fr: "« Guardar una copia (PDF) » te fait une feuille avec tout, pour la garder ou la montrer.", en: "“Guardar una copia (PDF)” makes a sheet with everything, to keep or show.", ar: "«Guardar una copia (PDF)» يصنع لك ورقة فيها كل شيء، لتحفظها أو تعرضها." } },
      { go: "descansos", tab: '#desc-tabs [data-tab="ajustes"]', sel: '.desc-opciones', x: { es: "En «Ajustes» dices si haces internacional o vas con otro conductor. Así las cuentas salen bien.", ro: "La «Ajustes» spui dacă faci transport internațional sau mergi cu alt șofer. Așa calculele ies corect.", pt: "Em «Ajustes» dizes se fazes internacional ou se vais com outro motorista. Assim as contas saem certas.", fr: "Dans « Ajustes », tu dis si tu fais de l'international ou si tu roules avec un autre conducteur. Ainsi les calculs sont justes.", en: "In “Ajustes” you say if you drive internationally or with another driver. That way the numbers come out right.", ar: "في «Ajustes» تقول إن كنت تعمل في النقل الدولي أو مع سائق آخر. هكذا تكون الحسابات صحيحة." } },
      { go: "descansos", tab: '#desc-tabs [data-tab="ajustes"]', sel: '#desc-avisar-caja', op: 1, x: { es: "Y aquí activas los avisos en el móvil antes de tus descansos.", ro: "Și aici pornești alertele pe telefon înainte de odihnele tale.", pt: "E aqui ativas os avisos no telemóvel antes dos teus descansos.", fr: "Et ici, tu actives les alertes sur le téléphone avant tes repos.", en: "And here you turn on phone alerts before your rests.", ar: "وهنا تشغّل التنبيهات في الهاتف قبل أوقات راحتك." } },
      { go: "descansos", tab: '#desc-tabs [data-tab="hoy"]', sel: '#desc-hoy', x: { es: "Y volvemos a «Hoy», que es donde vas a mirar cada día.", ro: "Și ne întoarcem la «Hoy», unde te vei uita în fiecare zi.", pt: "E voltamos a «Hoy», que é onde vais ver todos os dias.", fr: "Et on revient à « Hoy », là où tu regarderas chaque jour.", en: "And back to “Hoy”, where you will look every day.", ar: "ونعود إلى «Hoy»، حيث ستنظر كل يوم." } },
    ] },
    { id: "ganancias", ic: "euro", t: { es: "Apuntar lo que gano", ro: "Să notez cât câștig", pt: "Apontar o que ganho", fr: "Noter ce que je gagne", en: "Write down what I earn", ar: "تسجيل ما أكسبه" }, pasos: [
      { go: "inicio", sel: NAV("ganancias"), x: { es: "Toca el botón redondo del centro, «Incentivos».", ro: "Apasă butonul rotund din mijloc, «Incentivos».", pt: "Toca no botão redondo do meio, «Incentivos».", fr: "Touche le bouton rond du milieu, « Incentivos ».", en: "Tap the round button in the middle, “Incentivos”.", ar: "اضغط الزر الدائري في الوسط، «Incentivos»." } },
      { go: "ganancias", tab: '[data-gtab="dia"]', sel: "#gan-tira", x: { es: "Arriba ves lo ganado hoy, esta semana y este mes. Lo verde es dinero que has ganado.", ro: "Sus vezi cât ai câștigat azi, săptămâna aceasta și luna aceasta. Verdele e banii câștigați.", pt: "Em cima vês o que ganhaste hoje, esta semana e este mês. O verde é dinheiro ganho.", fr: "En haut, ce que tu as gagné aujourd'hui, cette semaine et ce mois. Le vert, c'est l'argent gagné.", en: "At the top you see what you earned today, this week and this month. Green means money earned.", ar: "في الأعلى ترى ما كسبته اليوم وهذا الأسبوع وهذا الشهر. اللون الأخضر هو المال الذي كسبته." } },
      { go: "ganancias", tab: '[data-gtab="dia"]', sel: "#gan-dia .gan-grupo, #gan-dia .gan-indice", x: { es: "Marca lo que has hecho hoy: dietas, suplementos y pluses. Si no lo ves, usa el buscador.", ro: "Bifează ce ai făcut azi: diurne, suplimente și sporuri. Dacă nu găsești, folosește căutarea.", pt: "Marca o que fizeste hoje: ajudas de custo, suplementos e prémios. Se não vês, usa a pesquisa.", fr: "Coche ce que tu as fait aujourd'hui : indemnités, suppléments et primes. Sinon, utilise la recherche.", en: "Tick what you did today: allowances, supplements and bonuses. If you can't see it, use the search.", ar: "ضع علامة على ما فعلته اليوم: البدلات والإضافات والعلاوات. إذا لم تجده، استعمل البحث." } },
      { go: "ganancias", tab: '[data-gtab="dia"]', sel: '#gan-buscar', x: { es: "¿No encuentras algo? Escribe aquí una palabra, por ejemplo «noche» o «festivo».", ro: "Nu găsești ceva? Scrie aici un cuvânt, de exemplu «noche» sau «festivo».", pt: "Não encontras algo? Escreve aqui uma palavra, por exemplo «noche» ou «festivo».", fr: "Tu ne trouves pas ? Écris ici un mot, par exemple « noche » ou « festivo ».", en: "Can't find something? Type a word here, for example “noche” or “festivo”.", ar: "لا تجد شيئاً؟ اكتب هنا كلمة، مثلاً «noche» أو «festivo»." } },
      { go: "ganancias", tab: '[data-gtab="dia"]', sel: '#gan-horarios > summary, #gan-horarios', x: { es: "Los cuadros azules con la «i» explican cosas. Este dice cuándo se cobra cada parte de la dieta. Tócalo para abrirlo.", ro: "Casetele albastre cu «i» explică lucruri. Aceasta spune când se plătește fiecare parte a diurnei. Apasă ca s-o deschizi.", pt: "As caixas azuis com o «i» explicam coisas. Esta diz quando se cobra cada parte da ajuda de custo. Toca para abrir.", fr: "Les cases bleues avec le « i » expliquent des choses. Celle-ci dit quand chaque partie de l'indemnité est payée. Touche pour l'ouvrir.", en: "The blue boxes with the “i” explain things. This one says when each part of the allowance is paid. Tap it to open.", ar: "المربعات الزرقاء مع «i» تشرح أشياء. هذا يقول متى يُدفع كل جزء من البدل. اضغط لفتحه." } },
      { go: "ganancias", tab: '[data-gtab="dia"]', sel: "#gan-dia .gan-total", x: { es: "El total del día, como un billete. Se suma solo.", ro: "Totalul zilei, ca o bancnotă. Se adună singur.", pt: "O total do dia, como uma nota. Soma-se sozinho.", fr: "Le total du jour, comme un billet. Il s'additionne tout seul.", en: "The day's total, like a banknote. It adds up by itself.", ar: "مجموع اليوم، مثل ورقة نقدية. يُجمع وحده." } },
      { go: "ganancias", tab: '[data-gtab="dia"]', sel: "#gan-libre", x: { es: "Si no has trabajado, toca el botón naranja «Marcar este día como libre».", ro: "Dacă n-ai lucrat, apasă butonul portocaliu «Marcar este día como libre».", pt: "Se não trabalhaste, toca no botão laranja «Marcar este día como libre».", fr: "Si tu n'as pas travaillé, touche le bouton orange « Marcar este día como libre ».", en: "If you did not work, tap the orange button “Marcar este día como libre”.", ar: "إذا لم تعمل، اضغط الزر البرتقالي «Marcar este día como libre»." } },
            { go: "ganancias", tab: '[data-gtab="semana"]', sel: '#gan-semana', x: { es: "En «Semana» ves lo que llevas esta semana, día a día.", ro: "La «Semana» vezi cât ai strâns săptămâna aceasta, zi cu zi.", pt: "Em «Semana» vês o que levas esta semana, dia a dia.", fr: "Dans « Semana », tu vois ton cumul de la semaine, jour par jour.", en: "In “Semana” you see your total this week, day by day.", ar: "في «Semana» ترى ما جمعته هذا الأسبوع، يوماً بيوم." } },
            { go: "ganancias", tab: '[data-gtab="semana"]', sel: '#gan-semana .gan-leyenda', x: { es: "Debajo del total tienes qué es cada color: verde, lo que cobras por semanas; morado, lo de la nómina; oscuro, los kilómetros que has hecho. El logo de CCOO marca los días con asuntos sindicales.", ro: "Sub total ai ce înseamnă fiecare culoare: verde, ce încasezi pe săptămână; mov, ce intră în salariu; închis, kilometrii parcurși. Sigla CCOO marchează zilele cu activitate sindicală.", pt: "Por baixo do total tens o que é cada cor: verde, o que recebes por semanas; roxo, o do recibo de vencimento; escuro, os quilómetros que fizeste. O logótipo da CCOO marca os dias com assuntos sindicais.", fr: "Sous le total, tu as ce que veut dire chaque couleur : vert, ce que tu touches par semaine ; violet, ce qui va sur la fiche de paie ; foncé, les kilomètres faits. Le logo CCOO marque les jours d'activité syndicale.", en: "Below the total you see what each colour means: green, what you are paid weekly; purple, what goes on your payslip; dark, the kilometres you've driven. The CCOO logo marks days with union duties.", ar: "تحت المجموع ترى معنى كل لون: الأخضر ما تقبضه أسبوعياً، والبنفسجي ما يدخل في كشف الراتب، والداكن الكيلومترات التي قطعتها. شعار CCOO يميّز أيام النشاط النقابي." } },
      { go: "ganancias", tab: '[data-gtab="mes"]', sel: '#gan-mes', x: { es: "En «Mes» ves el total del mes y guardas el PDF. Lo que cobras en nómina va en el billete morado.", ro: "La «Mes» vezi totalul lunii și salvezi PDF-ul. Ce primești pe fluturaș e în bancnota mov.", pt: "Em «Mes» vês o total do mês e guardas o PDF. O que recebes no recibo vai na nota roxa.", fr: "Dans « Mes », tu vois le total du mois et tu enregistres le PDF. Ce que tu touches sur la fiche de paie est dans le billet violet.", en: "In “Mes” you see the month's total and save the PDF. What you get on your payslip is in the purple banknote.", ar: "في «Mes» ترى مجموع الشهر وتحفظ ملف PDF. ما تتقاضاه في كشف الراتب موجود في الورقة البنفسجية." } },
      { go: "ganancias", tab: '[data-gtab="km"]', sel: '#gan-km', x: { es: "En «Km» apuntas los kilómetros. El billete verde con «+» son los km que te han pagado; el marco oscuro, el total de la semana y del mes.", ro: "La «Km» notezi kilometrii. Bancnota verde cu «+» sunt km plătiți; cadrul închis, totalul săptămânii și al lunii.", pt: "Em «Km» apontas os quilómetros. A nota verde com «+» são os km que te pagaram; o quadro escuro, o total da semana e do mês.", fr: "Dans « Km », tu notes les kilomètres. Le billet vert avec « + », ce sont les km payés ; le cadre foncé, le total de la semaine et du mois.", en: "In “Km” you write down the kilometres. The green banknote with “+” is the paid km; the dark frame is the week's and month's total.", ar: "في «Km» تسجل الكيلومترات. الورقة الخضراء مع «+» هي الكيلومترات المدفوعة؛ والإطار الداكن هو مجموع الأسبوع والشهر." } },
      { go: "ganancias", tab: '[data-gtab="ajustes"]', sel: '#gan-ajustes', x: { es: "En «Ajustes» pones lo que cobras tú, si no te cuadra la tabla, y lo que cobras fijo cada mes.", ro: "La «Ajustes» pui cât câștigi tu, dacă nu se potrivește tabelul, și ce primești fix în fiecare lună.", pt: "Em «Ajustes» pões o que tu ganhas, se a tabela não bater certo, e o que recebes fixo cada mês.", fr: "Dans « Ajustes », tu mets ce que tu touches, si le tableau ne correspond pas, et ce que tu touches fixe chaque mois.", en: "In “Ajustes” you enter what you get paid, if the table doesn't match, and what you get fixed each month.", ar: "في «Ajustes» تضع ما تتقاضاه أنت، إذا لم يطابق الجدول، وما تتقاضاه ثابتاً كل شهر." } },
      { go: "ganancias", tab: '[data-gtab="dia"]', sel: '#gan-tira', x: { es: "Y volvemos a «Día», donde apuntas cada día.", ro: "Și ne întoarcem la «Día», unde notezi în fiecare zi.", pt: "E voltamos a «Día», onde apontas cada dia.", fr: "Et on revient à « Día », où tu notes chaque jour.", en: "And back to “Día”, where you write down each day.", ar: "ونعود إلى «Día»، حيث تسجل كل يوم." } },
    ] },
    { id: "registro", ic: "reloj", t: { es: "Apuntar en el Registro (como el tacógrafo)", ro: "Să notez în Registru (ca tahograful)", pt: "Apontar no Registo (como o tacógrafo)", fr: "Noter dans le Registre (comme le tachygraphe)", en: "Use the Log (like the tachograph)", ar: "التسجيل في السجل (مثل التاكوغراف)" }, pasos: [
      { go: "inicio", sel: '.ar-atajos a[href="#registro"]', x: { es: "En Inicio, toca «Registro del conductor».", ro: "La Inicio, apasă «Registro del conductor».", pt: "No Início, toca em «Registro del conductor».", fr: "Sur l'accueil, touche « Registro del conductor ».", en: "On the home screen, tap “Registro del conductor”.", ar: "في الصفحة الرئيسية، اضغط «Registro del conductor»." } },
      { go: "registro", sel: "#rg-botones", x: { es: "Toca lo que vas a hacer: Conducción, Carga, Descarga, Otros trabajos o Disponibilidad. Cada uno tiene su color.", ro: "Apasă ce vei face: Conducere, Încărcare, Descărcare, Alte lucrări sau Disponibilitate. Fiecare are culoarea lui.", pt: "Toca no que vais fazer: Condução, Carga, Descarga, Outros trabalhos ou Disponibilidade. Cada um tem a sua cor.", fr: "Touche ce que tu vas faire : Conduite, Chargement, Déchargement, Autres travaux ou Disponibilité. Chacun a sa couleur.", en: "Tap what you are going to do: Driving, Loading, Unloading, Other work or Availability. Each has its colour.", ar: "اضغط ما ستفعله: قيادة، تحميل، تفريغ، أعمال أخرى أو جاهزية. لكل واحد لونه." } },
      { go: "registro", sel: "#rg-botones", x: { es: "Antes de cambiar, la app pregunta «¿Empiezas…?». Toca «Sí, empezar». Así no se cambia sin querer.", ro: "Înainte să schimbe, aplicația întreabă «Începi…?». Apasă «Da, încep». Așa nu se schimbă din greșeală.", pt: "Antes de mudar, a app pergunta «Começas…?». Toca em «Sí, empezar». Assim não muda sem querer.", fr: "Avant de changer, l'appli demande « Tu commences… ? ». Touche « Sí, empezar ». Ainsi rien ne change par erreur.", en: "Before changing, the app asks “Are you starting…?”. Tap “Sí, empezar”. So nothing changes by mistake.", ar: "قبل التغيير، يسألك التطبيق «هل تبدأ…؟». اضغط «Sí, empezar». هكذا لا يتغير شيء بالخطأ." } },
      { go: "registro", sel: '#rg-rapido', x: { es: "Para descansar, toca «Me hago un descanso». Así se apunta el descanso de un toque.", ro: "Ca să te odihnești, apasă «Me hago un descanso». Așa se notează odihna dintr-o atingere.", pt: "Para descansar, toca em «Me hago un descanso». Assim o descanso aponta-se com um toque.", fr: "Pour te reposer, touche « Me hago un descanso ». Le repos est noté d'un seul geste.", en: "To rest, tap “Me hago un descanso”. The rest is logged with one tap.", ar: "لكي ترتاح، اضغط «Me hago un descanso». هكذا تُسجَّل الراحة بلمسة واحدة." } },
      { go: "registro", sel: "#rg-ahora", x: { es: "Aquí ves lo que haces ahora y el tiempo que llevas.", ro: "Aici vezi ce faci acum și cât timp a trecut.", pt: "Aqui vês o que estás a fazer agora e há quanto tempo.", fr: "Ici, tu vois ce que tu fais maintenant et depuis combien de temps.", en: "Here you see what you are doing now and for how long.", ar: "هنا ترى ما تفعله الآن ومنذ متى." } },
      { go: "registro", sel: "#rg-apuntado > summary, #rg-apuntado", x: { es: "En «Lo apuntado» borras o apuntas a mano. Si te equivocas, «Deshacer» vuelve atrás varias veces.", ro: "La «Lo apuntado» ștergi sau notezi de mână. Dacă greșești, «Deshacer» te duce înapoi de mai multe ori.", pt: "Em «Lo apuntado» apagas ou apontas à mão. Se te enganares, «Deshacer» volta atrás várias vezes.", fr: "Dans « Lo apuntado », tu effaces ou notes à la main. En cas d'erreur, « Deshacer » revient en arrière plusieurs fois.", en: "In “Lo apuntado” you delete or add by hand. If you make a mistake, “Deshacer” goes back several steps.", ar: "في «Lo apuntado» تحذف أو تسجل يدوياً. إذا أخطأت، «Deshacer» يرجع عدة خطوات." } },
      { go: "registro", sel: '#rg-cifras, #rg-resumen', x: { es: "Aquí ves cuánto llevas hoy, esta semana y este mes. Cada actividad con su color.", ro: "Aici vezi cât ai strâns azi, săptămâna aceasta și luna aceasta. Fiecare activitate cu culoarea ei.", pt: "Aqui vês quanto levas hoje, esta semana e este mês. Cada atividade com a sua cor.", fr: "Ici, tu vois ton cumul du jour, de la semaine et du mois. Chaque activité avec sa couleur.", en: "Here you see your totals for today, this week and this month. Each activity has its colour.", ar: "هنا ترى مجموعك اليوم وهذا الأسبوع وهذا الشهر. كل نشاط بلونه." } },
      { go: "registro", sel: '#rg-dias > summary, #rg-dias', x: { es: "Aquí repasas los días anteriores, uno a uno.", ro: "Aici revezi zilele trecute, una câte una.", pt: "Aqui revês os dias anteriores, um a um.", fr: "Ici, tu revois les jours précédents, un par un.", en: "Here you go over previous days, one by one.", ar: "هنا تراجع الأيام السابقة، يوماً بيوم." } },
      { go: "registro", sel: '#rg-pdfc > summary, #rg-pdfc', x: { es: "Aquí sacas el PDF del registro, para guardarlo o enviarlo.", ro: "Aici scoți PDF-ul registrului, ca să-l păstrezi sau să-l trimiți.", pt: "Aqui tiras o PDF do registo, para guardar ou enviar.", fr: "Ici, tu sors le PDF du registre, pour le garder ou l'envoyer.", en: "Here you get the PDF of the log, to keep or send.", ar: "هنا تستخرج ملف PDF للسجل، لتحفظه أو ترسله." } },
      { go: "registro", sel: '#rg-guarda > summary, #rg-guarda', x: { es: "Y aquí haces una copia, por si cambias de móvil.", ro: "Și aici faci o copie, în caz că schimbi telefonul.", pt: "E aqui fazes uma cópia, caso mudes de telemóvel.", fr: "Et ici, tu fais une copie, au cas où tu changes de téléphone.", en: "And here you make a copy, in case you change phone.", ar: "وهنا تصنع نسخة، في حال غيّرت الهاتف." } },
      { go: "registro", sel: '#rg-mapa-yo, #rg-ruta', x: { es: "«Grabar mi ruta» guarda el camino mientras el mapa está abierto. Si no lo tocas, no se usa tu ubicación.", ro: "«Grabar mi ruta» salvează drumul cât timp harta e deschisă. Dacă nu-l apeși, locația ta nu se folosește.", pt: "«Grabar mi ruta» grava o caminho enquanto o mapa está aberto. Se não tocares, a tua localização não é usada.", fr: "« Grabar mi ruta » enregistre le trajet tant que la carte est ouverte. Si tu n'y touches pas, ta position n'est pas utilisée.", en: "“Grabar mi ruta” records the route while the map is open. If you don't tap it, your location is not used.", ar: "«Grabar mi ruta» يسجل الطريق ما دامت الخريطة مفتوحة. إذا لم تضغطه، لا يُستخدم موقعك." } },
    ] },
    { id: "aparcar", ic: "aparca", t: { es: "Buscar dónde aparcar", ro: "Să caut unde să parchez", pt: "Procurar onde estacionar", fr: "Chercher où me garer", en: "Find where to park", ar: "البحث عن مكان للتوقف" }, pasos: [
      { go: "inicio", sel: NAV("aparcar"), x: { es: "Toca «Aparcar», abajo.", ro: "Apasă «Aparcar», jos.", pt: "Toca em «Aparcar», em baixo.", fr: "Touche « Aparcar », en bas.", en: "Tap “Aparcar” at the bottom.", ar: "اضغط «Aparcar» في الأسفل." } },
      { go: "aparcar", sel: "#apc-cambiar", op: 1, x: { es: "Ya tienes una ruta puesta. Para buscar otra, toca este botón.", ro: "Ai deja un traseu. Ca să cauți altul, apasă acest buton.", pt: "Já tens uma rota. Para procurar outra, toca neste botão.", fr: "Tu as déjà un itinéraire. Pour en chercher un autre, touche ce bouton.", en: "You already have a route. To look for another, tap this button.", ar: "لديك طريق بالفعل. للبحث عن طريق آخر، اضغط هذا الزر." } },
      { go: "aparcar", sel: "#apc-desde", op: 1, x: { es: "Escribe de dónde sales. Si lo dejas vacío, es donde estás ahora.", ro: "Scrie de unde pleci. Dacă lași gol, e locul unde ești acum.", pt: "Escreve de onde sais. Se deixares vazio, é onde estás agora.", fr: "Écris d'où tu pars. Si tu laisses vide, c'est là où tu es.", en: "Type where you leave from. If you leave it empty, it is where you are now.", ar: "اكتب من أين تنطلق. إذا تركته فارغاً، فهو مكانك الحالي." } },
      { go: "aparcar", sel: "#apc-hasta", op: 1, x: { es: "Y adónde vas.", ro: "Și unde mergi.", pt: "E para onde vais.", fr: "Et où tu vas.", en: "And where you are going.", ar: "وإلى أين تذهب." } },
      { go: "aparcar", sel: '.apc-datos > summary, .apc-datos', op: 1, x: { es: "En «Datos de tu camión» pones alto, ancho, largo y peso. La ruta se calcula para tu camión.", ro: "La «Datos de tu camión» pui înălțimea, lățimea, lungimea și greutatea. Traseul se calculează pentru camionul tău.", pt: "Em «Datos de tu camión» pões altura, largura, comprimento e peso. A rota é calculada para o teu camião.", fr: "Dans « Datos de tu camión », tu mets hauteur, largeur, longueur et poids. L'itinéraire est calculé pour ton camion.", en: "In “Datos de tu camión” you enter height, width, length and weight. The route is worked out for your truck.", ar: "في «Datos de tu camión» تضع الارتفاع والعرض والطول والوزن. يُحسب الطريق لشاحنتك." } },
      { go: "aparcar", sel: "#apc-buscar", op: 1, x: { es: "Toca este botón y verás dónde parar por el camino.", ro: "Apasă acest buton și vei vedea unde poți opri pe drum.", pt: "Toca neste botão e verás onde parar pelo caminho.", fr: "Touche ce bouton et tu verras où t'arrêter en route.", en: "Tap this button and you will see where to stop on the way.", ar: "اضغط هذا الزر وسترى أين تتوقف في الطريق." } },
      { go: "aparcar", sel: '.apc-est, #apc-buscar', x: { es: "Cada aparcamiento sale con su color: verde, abierto; naranja, cierra pronto; rojo, cerrado. Y a cuántos kilómetros está.", ro: "Fiecare parcare apare cu culoarea ei: verde, deschisă; portocaliu, se închide curând; roșu, închisă. Și la câți kilometri este.", pt: "Cada estacionamento aparece com a sua cor: verde, aberto; laranja, fecha em breve; vermelho, fechado. E a quantos quilómetros está.", fr: "Chaque parking a sa couleur : vert, ouvert ; orange, ferme bientôt ; rouge, fermé. Et à combien de kilomètres il est.", en: "Each parking spot has its colour: green, open; orange, closing soon; red, closed. And how many kilometres away it is.", ar: "كل موقف يظهر بلونه: الأخضر مفتوح، البرتقالي يغلق قريباً، الأحمر مغلق. وكم كيلومتراً يبعد." } },
      { go: "aparcar", sel: 'li.apc .apc-llevar, #apc-buscar', x: { es: "«Llevarme aquí» abre el mapa del móvil para ir hasta allí.", ro: "«Llevarme aquí» deschide harta telefonului ca să mergi acolo.", pt: "«Llevarme aquí» abre o mapa do telemóvel para ires até lá.", fr: "« Llevarme aquí » ouvre la carte du téléphone pour y aller.", en: "“Llevarme aquí” opens the phone's map to get there.", ar: "«Llevarme aquí» يفتح خريطة الهاتف للذهاب إلى هناك." } },
      { go: "aparcar", sel: '.apc-mas-acc > summary, #apc-buscar', x: { es: "En «Opinar o avisar de un error» dices si estaba abierto o qué tiene. Así ayudas a los compañeros.", ro: "La «Opinar o avisar de un error» spui dacă era deschis sau ce are. Așa îi ajuți pe colegi.", pt: "Em «Opinar o avisar de un error» dizes se estava aberto ou o que tem. Assim ajudas os colegas.", fr: "Dans « Opinar o avisar de un error », tu dis si c'était ouvert ou ce qu'il y a. Tu aides ainsi les collègues.", en: "In “Opinar o avisar de un error” you say if it was open or what it has. That helps other drivers.", ar: "في «Opinar o avisar de un error» تقول إن كان مفتوحاً أو ماذا فيه. هكذا تساعد زملاءك." } },
      { go: "aparcar", sel: '#apc-abre-mapa', op: 1, x: { es: "Sin ruta, «Abrir el mapa» te enseña los aparcamientos de la zona.", ro: "Fără traseu, «Abrir el mapa» îți arată parcările din zonă.", pt: "Sem rota, «Abrir el mapa» mostra-te os estacionamentos da zona.", fr: "Sans itinéraire, « Abrir el mapa » te montre les parkings du coin.", en: "Without a route, “Abrir el mapa” shows you the parking spots nearby.", ar: "بدون طريق، «Abrir el mapa» يعرض لك المواقف في المنطقة." } },
      { go: "aparcar", sel: '#apc-mios > summary, #apc-mios', op: 1, x: { es: "En «Mis aparcamientos» guardas tus sitios de siempre, solo en este móvil.", ro: "La «Mis aparcamientos» îți salvezi locurile obișnuite, doar pe acest telefon.", pt: "Em «Mis aparcamientos» guardas os teus sítios de sempre, só neste telemóvel.", fr: "Dans « Mis aparcamientos », tu gardes tes endroits habituels, seulement sur ce téléphone.", en: "In “Mis aparcamientos” you keep your usual places, only on this phone.", ar: "في «Mis aparcamientos» تحفظ أماكنك المعتادة، في هذا الهاتف فقط." } },
    ] },
    { id: "mas", ic: "apps", t: { es: "Encontrar otra herramienta", ro: "Să găsesc altă unealtă", pt: "Encontrar outra ferramenta", fr: "Trouver un autre outil", en: "Find another tool", ar: "إيجاد أداة أخرى" }, pasos: [
      { go: "inicio", sel: NAV("mas"), x: { es: "Todo lo demás está en «Más», abajo a la derecha.", ro: "Tot restul e la «Más», jos în dreapta.", pt: "Todo o resto está em «Más», em baixo à direita.", fr: "Tout le reste est dans « Más », en bas à droite.", en: "Everything else is in “Más”, bottom right.", ar: "كل الباقي في «Más»، في الأسفل." } },
      { go: "mas", sel: "#ar-busca", x: { es: "Escribe lo que buscas: multas, gálibos, nómina…", ro: "Scrie ce cauți: amenzi, gabarite, fluturaș…", pt: "Escreve o que procuras: multas, alturas, recibo…", fr: "Écris ce que tu cherches : amendes, gabarits, fiche de paie…", en: "Type what you are looking for: fines, clearances, payslip…", ar: "اكتب ما تبحث عنه: مخالفات، ارتفاعات، كشف الراتب…" } },
      { go: "mas", sel: "#ar-grupos", x: { es: "O mira los grupos: cada herramienta dice para qué sirve.", ro: "Sau uită-te la grupuri: fiecare unealtă spune la ce folosește.", pt: "Ou vê os grupos: cada ferramenta diz para que serve.", fr: "Ou regarde les groupes : chaque outil dit à quoi il sert.", en: "Or look at the groups: each tool says what it is for.", ar: "أو انظر إلى المجموعات: كل أداة تقول ما فائدتها." } },
      { go: "mas", sel: '#ar-grupos .ar-gl a, #ar-grupos', x: { es: "Toca una herramienta para abrirla. Para volver, toca otra vez «Más», abajo.", ro: "Apasă o unealtă ca s-o deschizi. Ca să revii, apasă din nou «Más», jos.", pt: "Toca numa ferramenta para a abrir. Para voltar, toca outra vez em «Más», em baixo.", fr: "Touche un outil pour l'ouvrir. Pour revenir, touche encore « Más », en bas.", en: "Tap a tool to open it. To come back, tap “Más” again at the bottom.", ar: "اضغط أداة لفتحها. للعودة، اضغط «Más» مرة أخرى في الأسفل." } },
      { go: "mas", sel: '#v-mas [data-mudanza]', x: { es: "«Mis datos»: haz una copia de lo que apuntas, o tráela de otro móvil.", ro: "«Mis datos»: fă o copie a ce notezi sau adu-o de pe alt telefon.", pt: "«Mis datos»: faz uma cópia do que apontas, ou traz de outro telemóvel.", fr: "« Mis datos » : fais une copie de ce que tu notes, ou récupère-la d'un autre téléphone.", en: "“Mis datos”: make a copy of what you log, or bring it from another phone.", ar: "«Mis datos»: اصنع نسخة مما تسجله، أو استرجعها من هاتف آخر." } },
      { go: "mas", sel: "[data-ar-arreglar]", x: { es: "Si la app se ve rara o rota, toca «Arreglar», arriba a la derecha. Tus datos no se borran.", ro: "Dacă aplicația arată ciudat sau stricat, apasă «Arreglar», sus în dreapta. Datele tale nu se șterg.", pt: "Se a app parecer estranha ou estragada, toca em «Arreglar», em cima à direita. Os teus dados não se apagam.", fr: "Si l'appli s'affiche bizarrement, touche « Arreglar », en haut à droite. Tes données ne sont pas effacées.", en: "If the app looks odd or broken, tap “Arreglar” at the top right. Your data is not deleted.", ar: "إذا بدا التطبيق غريبًا أو معطّلًا، اضغط «Arreglar» في الأعلى. بياناتك لا تُحذف." } },
      { go: "mas", sel: '#v-mas > .ar-guia', x: { es: "Y abajo, la guía en texto, para leerla con calma.", ro: "Și jos, ghidul în text, ca să-l citești în liniște.", pt: "E em baixo, o guia em texto, para ler com calma.", fr: "Et en bas, le guide écrit, à lire tranquillement.", en: "And at the bottom, the written guide, to read calmly.", ar: "وفي الأسفل، الدليل المكتوب، لتقرأه بهدوء." } },
    ] },
    // v300 (Lorena: «el logo de sindicato en el calendario… que no se te olvide nada», también en rumano)
    { id: "calendario", ic: "calendario", t: { es: "Ver las fechas del sindicato", ro: "Să văd datele sindicatului", pt: "Ver as datas do sindicato", fr: "Voir les dates du syndicat", en: "See the union's dates", ar: "رؤية مواعيد النقابة" }, pasos: [
      { go: "mas", sel: "#ar-g-sindicato", x: { es: "El calendario está en «Más», en «Avisos y publicaciones».", ro: "Calendarul e la «Más», în «Avisos y publicaciones».", pt: "O calendário está em «Más», em «Avisos y publicaciones».", fr: "Le calendrier est dans « Más », dans « Avisos y publicaciones ».", en: "The calendar is in “Más”, under “Avisos y publicaciones”.", ar: "التقويم موجود في «Más»، داخل «Avisos y publicaciones»." } },
      { go: "calendario", sel: "#cal-dias", x: { es: "Los días con el logo de CCOO son cosas del sindicato: asambleas, reuniones, negociaciones y elecciones.", ro: "Zilele cu sigla CCOO sunt lucruri ale sindicatului: adunări, întâlniri, negocieri și alegeri.", pt: "Os dias com o logótipo da CCOO são coisas do sindicato: assembleias, reuniões, negociações e eleições.", fr: "Les jours avec le logo de CCOO sont des choses du syndicat : assemblées, réunions, négociations et élections.", en: "Days with the CCOO logo are union matters: assemblies, meetings, negotiations and elections.", ar: "الأيام التي تحمل شعار CCOO هي أمور النقابة: جمعيات واجتماعات ومفاوضات وانتخابات." } },
      { go: "calendario", sel: "#cal-detalle", x: { es: "Toca un día para ver qué hay, a qué hora y dónde. Con «Añadir a mi calendario» el móvil te avisa el día antes.", ro: "Apasă o zi ca să vezi ce este, la ce oră și unde. Cu «Añadir a mi calendario» telefonul te anunță cu o zi înainte.", pt: "Toca num dia para ver o que há, a que horas e onde. Com «Añadir a mi calendario» o telemóvel avisa-te no dia antes.", fr: "Touche un jour pour voir ce qu'il y a, à quelle heure et où. Avec « Añadir a mi calendario », le téléphone te prévient la veille.", en: "Tap a day to see what's on, when and where. With “Añadir a mi calendario” your phone reminds you the day before.", ar: "اضغط على يوم لترى ما فيه ومتى وأين. مع «Añadir a mi calendario» ينبهك الهاتف في اليوم السابق." } },
    ] },
    // v300: «Mi calendario» (lo pidió Lorena, 7/12/2026), con voz en los 6 idiomas
    { id: "micalendario", ic: "calendario", t: { es: "Apuntar un recordatorio en mi calendario", ro: "Să notez un memento în calendarul meu", pt: "Apontar um lembrete no meu calendário", fr: "Noter un rappel dans mon calendrier", en: "Add a reminder to my calendar", ar: "تسجيل تذكير في تقويمي" }, pasos: [
      { go: "mas", sel: "#ar-g-micalendario", x: { es: "«Mi calendario» está en «Más».", ro: "«Mi calendario» este la «Más».", pt: "«Mi calendario» está em «Más».", fr: "« Mi calendario » est dans « Más ».", en: "“Mi calendario” is in “Más”.", ar: "«Mi calendario» موجود في «Más»." } },
      { go: "micalendario", sel: "#mc-dias", x: { es: "Los días en rojo son festivos. Un punto azul es un recordatorio tuyo. El logo de CCOO es una fecha del sindicato.", ro: "Zilele cu roșu sunt sărbători. Un punct albastru este un memento al tău. Sigla CCOO este o dată a sindicatului.", pt: "Os dias a vermelho são feriados. Um ponto azul é um lembrete teu. O logótipo da CCOO é uma data do sindicato.", fr: "Les jours en rouge sont fériés. Un point bleu est un de tes rappels. Le logo de CCOO est une date du syndicat.", en: "Red days are public holidays. A blue dot is one of your reminders. The CCOO logo is a union date.", ar: "الأيام باللون الأحمر عطل رسمية. النقطة الزرقاء تذكير خاص بك. شعار CCOO موعد للنقابة." } },
      { go: "micalendario", sel: "#mc-detalle", x: { es: "Toca un día, escribe lo que no quieres olvidar y toca «Guardar recordatorio». Se queda solo en tu móvil.", ro: "Apasă o zi, scrie ce nu vrei să uiți și apasă «Guardar recordatorio». Rămâne doar pe telefonul tău.", pt: "Toca num dia, escreve o que não queres esquecer e toca em «Guardar recordatorio». Fica só no teu telemóvel.", fr: "Touche un jour, écris ce que tu ne veux pas oublier et touche « Guardar recordatorio ». Ça reste seulement sur ton téléphone.", en: "Tap a day, write what you don't want to forget and tap “Guardar recordatorio”. It stays only on your phone.", ar: "اضغط على يوم، واكتب ما لا تريد نسيانه، ثم اضغط «Guardar recordatorio». يبقى فقط في هاتفك." } },
      { go: "micalendario", sel: "#mc-prox", x: { es: "Abajo, «Lo que viene»: los próximos festivos, tus recordatorios y las fechas del sindicato.", ro: "Jos, «Lo que viene»: următoarele sărbători, mementourile tale și datele sindicatului.", pt: "Em baixo, «Lo que viene»: os próximos feriados, os teus lembretes e as datas do sindicato.", fr: "En bas, « Lo que viene » : les prochains jours fériés, tes rappels et les dates du syndicat.", en: "Below, “Lo que viene”: upcoming holidays, your reminders and union dates.", ar: "في الأسفل، «Lo que viene»: العطل القادمة وتذكيراتك ومواعيد النقابة." } },
    ] },
    { id: "ver", ic: "grande", t: { es: "Ver la letra más grande o la pantalla oscura", ro: "Litere mai mari sau ecran întunecat", pt: "Letra maior ou ecrã escuro", fr: "Texte plus grand ou écran sombre", en: "Bigger text or a dark screen", ar: "خط أكبر أو شاشة داكنة" }, pasos: [
      { sel: "[data-ar-letra]", x: { es: "«Letra» hace la letra más grande. Tócalo otra vez para más grande todavía.", ro: "«Letra» mărește literele. Apasă din nou pentru și mai mari.", pt: "«Letra» aumenta a letra. Toca outra vez para ainda maior.", fr: "« Letra » agrandit le texte. Touche encore pour plus grand.", en: "“Letra” makes the text bigger. Tap again for even bigger.", ar: "«Letra» يكبّر الخط. اضغط مرة أخرى لتكبيره أكثر." } },
      { sel: "[data-ar-tema]", x: { es: "«Oscuro» pone la pantalla oscura, para la noche. «Claro» la vuelve clara.", ro: "«Oscuro» face ecranul întunecat, pentru noapte. «Claro» îl face luminos.", pt: "«Oscuro» põe o ecrã escuro, para a noite. «Claro» volta a pô-lo claro.", fr: "« Oscuro » met l'écran en sombre, pour la nuit. « Claro » le remet clair.", en: "“Oscuro” makes the screen dark, for the night. “Claro” makes it light again.", ar: "«Oscuro» يجعل الشاشة داكنة، لليل. «Claro» يعيدها فاتحة." } },
    ] },
    { id: "datos", ic: "copia", t: { es: "Guardar mis datos o cambiar de móvil", ro: "Să-mi salvez datele sau să schimb telefonul", pt: "Guardar os meus dados ou mudar de telemóvel", fr: "Sauver mes données ou changer de téléphone", en: "Save my data or change phone", ar: "حفظ بياناتي أو تغيير الهاتف" }, pasos: [
      { go: "mas", sel: "#cab-app, [data-mudanza]", x: { es: "Lo que apuntas está solo en este móvil. En «Mis datos» haces una copia en un archivo.", ro: "Ce notezi e doar pe acest telefon. La «Mis datos» faci o copie într-un fișier.", pt: "O que apontas está só neste telemóvel. Em «Mis datos» fazes uma cópia num ficheiro.", fr: "Ce que tu notes reste sur ce téléphone. Dans « Mis datos », tu fais une copie dans un fichier.", en: "What you write down is only on this phone. In “Mis datos” you make a copy in a file.", ar: "ما تسجله موجود فقط في هذا الهاتف. في «Mis datos» تصنع نسخة في ملف." } },
      { go: "mas", sel: "#cab-app, [data-mudanza]", x: { es: "Si cambias de móvil, en el nuevo vuelves a «Mis datos» y traes la copia.", ro: "Dacă schimbi telefonul, pe cel nou intri iar la «Mis datos» și aduci copia.", pt: "Se mudares de telemóvel, no novo voltas a «Mis datos» e trazes a cópia.", fr: "Si tu changes de téléphone, sur le nouveau, retourne dans « Mis datos » et récupère la copie.", en: "If you change phone, open “Mis datos” on the new one and bring the copy back.", ar: "إذا غيّرت الهاتف، افتح «Mis datos» في الجديد واسترجع النسخة." } },
    ] },
  ];
  // Vídeo general (v292, lo pidió Lorena: «uno general de qué hace cada cosa y uno por apartado, donde se detalla bien»):
  // una frase por parte de la app. El detalle de cada apartado está en sus TEMAS (botón «Ver el vídeo» de cada pantalla).
  const GENERAL = [
      { go: "inicio", sel: '#ar-perdido', x: { es: "Te enseño qué hace cada parte de la app. Si te pierdes, toca siempre «Me he perdido», aquí arriba.", ro: "Îți arăt ce face fiecare parte a aplicației. Dacă te pierzi, apasă mereu «M-am pierdut», aici sus.", pt: "Mostro-te o que faz cada parte da app. Se te perderes, toca sempre em «Estou perdido», aqui em cima.", fr: "Je te montre ce que fait chaque partie de l'appli. Si tu te perds, touche toujours « Je suis perdu », ici en haut.", en: "I'll show you what each part of the app does. If you get lost, always tap “I'm lost” up here.", ar: "سأريك ما يفعله كل جزء من التطبيق. إذا تهت، اضغط دائماً «لقد تهت» هنا في الأعلى." } },
      { go: "inicio", sel: '#ar-nav a[data-ar="inicio"]', x: { es: "«Inicio»: lo de hoy de un vistazo y los atajos a lo que más se usa.", ro: "«Inicio»: ziua de azi dintr-o privire și scurtăturile spre ce se folosește mai des.", pt: "«Inicio»: o dia de hoje num relance e os atalhos para o que mais se usa.", fr: "« Inicio » : ta journée d'un coup d'œil et les raccourcis vers ce qui sert le plus.", en: "“Inicio”: today at a glance and shortcuts to what you use most.", ar: "«Inicio»: يومك بنظرة واحدة واختصارات لما تستعمله أكثر." } },
      { go: "inicio", sel: '#ar-nav a[data-ar="descansos"]', x: { es: "«Descansos»: apuntas tu jornada y te dice cuándo tienes que parar y descansar.", ro: "«Descansos»: îți notezi ziua de lucru și îți spune când trebuie să te oprești și să te odihnești.", pt: "«Descansos»: apontas a tua jornada e diz-te quando tens de parar e descansar.", fr: "« Descansos » : tu notes ta journée et l'appli te dit quand t'arrêter et te reposer.", en: "“Descansos”: you log your working day and it tells you when to stop and rest.", ar: "«Descansos»: تسجل يوم عملك ويقول لك متى يجب أن تتوقف وترتاح." } },
      { go: "inicio", sel: '#ar-nav a[data-ar="ganancias"]', x: { es: "«Incentivos»: marcas dietas y pluses y ves el dinero del día, la semana y el mes.", ro: "«Incentivos»: bifezi diurne și sporuri și vezi banii pe zi, săptămână și lună.", pt: "«Incentivos»: marcas ajudas de custo e prémios e vês o dinheiro do dia, da semana e do mês.", fr: "« Incentivos » : tu coches indemnités et primes et tu vois l'argent du jour, de la semaine et du mois.", en: "“Incentivos”: you tick allowances and bonuses and see the money for the day, week and month.", ar: "«Incentivos»: تضع علامة على البدلات والعلاوات وترى المال لليوم والأسبوع والشهر." } },
      { go: "inicio", sel: '#ar-nav a[data-ar="aparcar"]', x: { es: "«Aparcar»: dices adónde vas y te enseña dónde parar con el camión por el camino.", ro: "«Aparcar»: spui unde mergi și îți arată unde poți opri cu camionul pe drum.", pt: "«Aparcar»: dizes para onde vais e mostra-te onde parar com o camião pelo caminho.", fr: "« Aparcar » : tu dis où tu vas et l'appli te montre où t'arrêter avec le camion en route.", en: "“Aparcar”: you say where you're going and it shows where to stop with the truck on the way.", ar: "«Aparcar»: تقول إلى أين تذهب ويريك أين تتوقف بالشاحنة في الطريق." } },
      { go: "inicio", sel: '.ar-atajos a[href="#registro"]', x: { es: "«Registro del conductor»: apuntas lo que haces durante el día, como el tacógrafo.", ro: "«Registro del conductor»: notezi ce faci în timpul zilei, ca tahograful.", pt: "«Registro del conductor»: apontas o que fazes durante o dia, como o tacógrafo.", fr: "« Registro del conductor » : tu notes ce que tu fais dans la journée, comme le tachygraphe.", en: "“Registro del conductor”: you log what you do during the day, like the tachograph.", ar: "«Registro del conductor»: تسجل ما تفعله خلال اليوم، مثل التاكوغراف." } },
      { go: "inicio", sel: '#ar-nav a[data-ar="mas"]', x: { es: "«Más»: todo lo demás: multas, restricciones, nómina, clientes y muchas herramientas más.", ro: "«Más»: tot restul: amenzi, restricții, fluturaș de salariu, clienți și multe alte unelte.", pt: "«Más»: todo o resto: multas, restrições, recibo de vencimento, clientes e muitas outras ferramentas.", fr: "« Más » : tout le reste : amendes, restrictions, fiche de paie, clients et bien d'autres outils.", en: "“Más”: everything else: fines, restrictions, payslip, customers and many more tools.", ar: "«Más»: كل الباقي: المخالفات، القيود، كشف الراتب، العملاء وأدوات أخرى كثيرة." } },
      { go: "inicio", sel: '#ar-barra-d', x: { es: "Arriba a la derecha: letra más grande y pantalla oscura.", ro: "Sus în dreapta: litere mai mari și ecran întunecat.", pt: "Em cima à direita: letra maior e ecrã escuro.", fr: "En haut à droite : texte plus grand et écran sombre.", en: "Top right: bigger text and dark screen.", ar: "في الأعلى: خط أكبر وشاشة داكنة." } },
      { go: "mas", sel: '#v-mas [data-mudanza]', x: { es: "Lo que apuntas se queda solo en este móvil. En «Mis datos» haces una copia, por si lo cambias.", ro: "Ce notezi rămâne doar pe acest telefon. La «Mis datos» faci o copie, în caz că îl schimbi.", pt: "O que apontas fica só neste telemóvel. Em «Mis datos» fazes uma cópia, caso o mudes.", fr: "Ce que tu notes reste sur ce téléphone. Dans « Mis datos », tu fais une copie, au cas où tu en changes.", en: "What you log stays only on this phone. In “Mis datos” you make a copy, in case you change it.", ar: "ما تسجله يبقى في هذا الهاتف فقط. في «Mis datos» تصنع نسخة، في حال غيّرته." } },
      { go: "descansos", sel: '#v-descansos > .tut-ver', x: { es: "Y en cada apartado tienes este botón azul, «Ver el vídeo», que lo explica todo con detalle.", ro: "Și în fiecare secțiune ai acest buton albastru, «Vezi videoclipul», care explică totul în detaliu.", pt: "E em cada secção tens este botão azul, «Ver o vídeo», que explica tudo em pormenor.", fr: "Et dans chaque partie, tu as ce bouton bleu, « Voir la vidéo », qui explique tout en détail.", en: "And every section has this blue button, “Watch the video”, which explains everything in detail.", ar: "وفي كل قسم يوجد هذا الزر الأزرق، «شاهد الفيديو»، الذي يشرح كل شيء بالتفصيل." } },
  ];

  // ---------- Estado ----------
  let lang = lee("ccoo-tut-idioma", "") || (() => { try { const m = typeof miIdioma === "function" ? miIdioma() : ""; return UI[m] ? m : "es"; } catch (_) { return "es"; } })();
  if (!UI[lang]) lang = "es";
  let voz = lee("ccoo-tut-voz", "1") === "1";
  let pasos = [], i = 0, dir = 1, parado = false, temporizador = 0, seguro = 0, menu = null, capa = null, dedoXY = null;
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
  function empieza(id, aqui) {
    pasos = id === "todo" ? GENERAL : (TEMAS.find(t => t.id === id) || TEMAS[0]).pasos;
    // Desde el botón «Ver el vídeo» de un apartado ya estás dentro: se salta cómo llegar hasta él
    if (aqui) { const k = pasos.findIndex(p => p.go === aqui); if (k > 0) pasos = pasos.slice(k); }
    i = 0; dir = 1; parado = false; dedoXY = null;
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
    if (langAntes != null) { lang = langAntes; langAntes = null; }
  }
  // Dentro de un <details> cerrado (menos su <summary>) no se ve, aunque el navegador le dé tamaño
  const plegado = (el) => { for (let d = el.parentElement && el.parentElement.closest("details:not([open])"); d; d = d.parentElement && d.parentElement.closest("details:not([open])")) { const su = d.querySelector(":scope > summary"); if (!(su && su.contains(el))) return true; } return false; };
  const visible = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden" && !plegado(el); };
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
        if (!actual && p.op) { i = dir < 0 && i > 0 ? i - 1 : i + 1; return muestra(); }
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
    const sigue = () => { if (!parado && capa && pasos[i] === p) { dir = 1; i++; muestra(); } };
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

  // ---------- «Ver el vídeo» en cada apartado (v292, lo pidió Lorena: «un botón en cada apartado en el que ponga el vídeo de qué
  // hace cada cosa… así cada apartado tiene su versión texto y visual») ----------
  // Va justo encima de la guía de texto de cada apartado y abre su tutorial (el mismo de «Me he perdido»), en el idioma elegido.
  const VIDEO_EN = [["descansos", "descansos", "#v-descansos > .desc-guia"], ["ganancias", "ganancias", "#v-ganancias > .desc-guia"],
    ["aparcar", "aparcar", "#v-aparcar > .apc-guia"], ["registro", "registro", "#v-registro > .intro-vista", true], ["mas", "mas", "#v-mas > .ar-guia"], ["calendario", "calendario", "#v-calendario > .intro-vista", true], ["micalendario", "micalendario", "#v-micalendario > .intro-vista", true]];
  // v302 (Lorena: «en cada guía de vídeo por apartado, elegir allí el idioma en el que quieres que te explique ESE apartado»):
  // debajo de cada «Ver el vídeo» van los 6 idiomas; el que elijas vale solo para ese apartado (ccoo-tut-idiomas, en este móvil).
  let aqui = {}; try { aqui = JSON.parse(lee("ccoo-tut-idiomas", "{}")) || {}; } catch (_) { aqui = {}; }
  const idiAqui = (vista) => (UI[aqui[vista]] ? aqui[vista] : lang);
  let langAntes = null; // mientras se ve el vídeo de un apartado, su idioma; al cerrar, vuelve el de siempre
  function ponVideos() {
    for (const [vista, tema, sel, despues] of VIDEO_EN) {
      const v = document.getElementById("v-" + vista); if (!v) continue;
      let b = v.querySelector(":scope > .tut-ver");
      if (!b) {
        const ref = document.querySelector(sel);
        b = document.createElement("button"); b.type = "button"; b.className = "tut-ver tut-ver-" + vista; b.dataset.tutTema = tema; b.dataset.tutAqui = vista;
        if (ref) { if (despues) ref.after(b); else ref.before(b); } else { const h = v.querySelector(":scope > h1, :scope > .desc-cab"); if (h) h.after(b); else v.prepend(b); }
      }
      let g = b.nextElementSibling && b.nextElementSibling.classList.contains("tut-ver-idi") ? b.nextElementSibling : null;
      if (!g) { g = document.createElement("div"); g.className = "tut-ver-idi"; g.setAttribute("role", "group"); b.after(g); }
      const l = idiAqui(vista), U = UI[l];
      b.lang = l; b.dir = l === "ar" ? "rtl" : "ltr";
      b.innerHTML = `<span class="tut-ver-play" aria-hidden="true"></span><span>${ec(U.ver)}</span>`;
      g.setAttribute("aria-label", U.idioma); g.lang = l;
      g.innerHTML = `<span class="tut-ver-idi-t">${ico("idioma", "p")}<span>${ec(U.idioma)}</span></span>` + IDIOMAS.map(([k, n]) => `<button type="button" data-tut-idi-aqui="${k}" data-vista="${vista}" lang="${k}" aria-pressed="${k === l}"${k === "ar" ? ' dir="rtl"' : ""}>${ec(n)}</button>`).join("");
    }
  }
  ponVideos();

  // ---------- Botones ----------
  btn.addEventListener("click", abreMenu);
  document.addEventListener("click", (e) => {
    const idi = e.target.closest("[data-tut-idioma]"), tema = e.target.closest("[data-tut-tema]"), b = e.target.closest("[data-tut]");
    if (idi) { lang = idi.dataset.tutIdioma; pon("ccoo-tut-idioma", lang); pintaMenu(); ponVideos(); const x = menu.querySelector(`[data-tut-idioma="${lang}"]`); if (x) x.focus(); return; }
    const ia = e.target.closest("[data-tut-idi-aqui]");
    if (ia) { aqui[ia.dataset.vista] = ia.dataset.tutIdiAqui; pon("ccoo-tut-idiomas", JSON.stringify(aqui)); ponVideos(); const x = document.querySelector(`[data-tut-idi-aqui="${ia.dataset.tutIdiAqui}"][data-vista="${ia.dataset.vista}"]`); if (x) x.focus(); return; }
    if (tema) { const va = tema.dataset.tutAqui; if (va && tema.classList.contains("tut-ver")) { if (langAntes == null) langAntes = lang; lang = idiAqui(va); } empieza(tema.dataset.tutTema, va); return; }
    if (!b) { if (menu && e.target === menu) cierraMenu(); return; }
    const q = b.dataset.tut;
    if (q === "cerrar") { cierraMenu(); cierraCapa(); btn.focus(); }
    else if (q === "otra") { abreMenu(); }
    else if (q === "sig") { parado = false; dir = 1; i = Math.min(i + 1, pasos.length); muestra(); }
    else if (q === "atras") { parado = false; dir = -1; i = Math.max(0, i - 1); muestra(); }
    else if (q === "pausa") { parado = !parado; if (parado) { clearTimeout(temporizador); clearTimeout(seguro); calla(); muestra(); clearTimeout(temporizador); } else muestra(); }
    else if (q === "voz") { voz = !voz; pon("ccoo-tut-voz", voz ? "1" : "0"); if (!voz) calla(); muestra(); }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && (menu || capa)) { cierraMenu(); cierraCapa(); btn.focus(); } });
  if (hayVoz()) { try { speechSynthesis.getVoices(); speechSynthesis.addEventListener("voiceschanged", () => {}); } catch (_) { /* nada */ } }
  // Para la prueba automática: abrir un tema sin tocar el menú
  window.MeHePerdido = { abre: abreMenu, empieza, cierra: () => { cierraMenu(); cierraCapa(); } };
})();
