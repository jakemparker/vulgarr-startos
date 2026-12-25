export const short = {
  en_US:
    'Self-hosted profanity and nudity filter for your Plex or Jellyfin library',
  es_ES:
    'Filtro de lenguaje soez y desnudos para su biblioteca de Plex o Jellyfin',
  de_DE:
    'Filter für Schimpfwörter und Nacktszenen in Ihrer Plex- oder Jellyfin-Mediathek',
  pl_PL: 'Filtr wulgaryzmów i nagości dla Twojej biblioteki Plex lub Jellyfin',
  fr_FR:
    'Filtre de grossièretés et de nudité pour votre médiathèque Plex ou Jellyfin',
}

export const long = {
  en_US:
    'Vulgarr is a self-hosted profanity and nudity filter that works alongside Radarr, Sonarr, Bazarr, and Plex or Jellyfin. Its audio filter matches subtitles against a word list you can edit and adds a second, selectable “Clean” audio track with the matches muted, leaving the original track untouched. Its video filter scans for nudity and explicit scenes with a classifier that runs on your server and creates a separate copy with them blurred, with the option to review every scene first. The two filters work independently, and you choose which movies, shows, or seasons to use them on.',
  es_ES:
    'Vulgarr es un filtro autoalojado de lenguaje soez y desnudos que funciona junto a Radarr, Sonarr, Bazarr y Plex o Jellyfin. Su filtro de audio compara los subtítulos con una lista de palabras que puede editar y añade una segunda pista de audio seleccionable, «Clean», con las coincidencias silenciadas, sin tocar la pista original. Su filtro de vídeo busca desnudos y escenas explícitas con un clasificador que se ejecuta en su servidor y crea una copia aparte con ellos difuminados, con la opción de revisar antes cada escena. Los dos filtros funcionan de forma independiente, y usted elige en qué películas, series o temporadas usarlos.',
  de_DE:
    'Vulgarr ist ein selbst gehosteter Filter für Schimpfwörter und Nacktszenen, der mit Radarr, Sonarr, Bazarr und Plex oder Jellyfin zusammenarbeitet. Der Audiofilter vergleicht Untertitel mit einer Wortliste, die Sie bearbeiten können, und fügt eine zweite, auswählbare Tonspur „Clean“ hinzu, in der die Treffer stumm sind. Die Originalspur bleibt unverändert. Der Videofilter sucht mit einem Klassifikator, der auf Ihrem Server läuft, nach Nacktheit und expliziten Szenen und erstellt eine separate Kopie, in der sie unscharf sind. Auf Wunsch prüfen Sie vorher jede Szene. Beide Filter arbeiten unabhängig voneinander, und Sie wählen, für welche Filme, Serien oder Staffeln Sie sie verwenden.',
  pl_PL:
    'Vulgarr to samodzielnie hostowany filtr wulgaryzmów i nagości, który współpracuje z Radarr, Sonarr, Bazarr oraz Plex lub Jellyfin. Filtr dźwięku porównuje napisy z listą słów, którą można edytować, i dodaje drugą ścieżkę dźwiękową do wyboru, „Clean”, z wyciszonymi trafieniami, nie zmieniając oryginalnej ścieżki. Filtr obrazu wyszukuje nagość i sceny o wyraźnie seksualnym charakterze za pomocą klasyfikatora działającego na Twoim serwerze i tworzy osobną kopię, w której są one rozmyte, z możliwością wcześniejszego przejrzenia każdej sceny. Oba filtry działają niezależnie, a Ty wybierasz, dla których filmów, seriali lub sezonów ich użyć.',
  fr_FR:
    'Vulgarr est un filtre auto-hébergé de grossièretés et de nudité qui fonctionne avec Radarr, Sonarr, Bazarr et Plex ou Jellyfin. Son filtre audio compare les sous-titres à une liste de mots modifiable et ajoute une seconde piste audio sélectionnable, « Clean », où les correspondances sont muettes, sans toucher à la piste d’origine. Son filtre vidéo recherche la nudité et les scènes explicites avec un classificateur qui s’exécute sur votre serveur et crée une copie distincte où elles sont floutées, avec la possibilité de vérifier d’abord chaque scène. Les deux filtres sont indépendants, et vous choisissez les films, séries ou saisons auxquels les appliquer.',
}

export const radarrDescription = {
  en_US:
    'Optional. Tells Vulgarr which movies you have and where they are. Selected in Connect Apps.',
  es_ES:
    'Opcional. Indica a Vulgarr qué películas tiene y dónde están. Se selecciona en Conectar aplicaciones.',
  de_DE:
    'Optional. Teilt Vulgarr mit, welche Filme Sie haben und wo sie liegen. Auswahl unter Apps verbinden.',
  pl_PL:
    'Opcjonalne. Informuje Vulgarr, jakie masz filmy i gdzie się znajdują. Wybierane w Połącz aplikacje.',
  fr_FR:
    'Optionnel. Indique à Vulgarr quels films vous avez et où ils se trouvent. À sélectionner dans Connecter les applications.',
}

export const sonarrDescription = {
  en_US:
    'Optional. Tells Vulgarr which TV episodes you have and where they are. Selected in Connect Apps.',
  es_ES:
    'Opcional. Indica a Vulgarr qué episodios de series tiene y dónde están. Se selecciona en Conectar aplicaciones.',
  de_DE:
    'Optional. Teilt Vulgarr mit, welche Serienfolgen Sie haben und wo sie liegen. Auswahl unter Apps verbinden.',
  pl_PL:
    'Opcjonalne. Informuje Vulgarr, jakie masz odcinki seriali i gdzie się znajdują. Wybierane w Połącz aplikacje.',
  fr_FR:
    'Optionnel. Indique à Vulgarr quels épisodes vous avez et où ils se trouvent. À sélectionner dans Connecter les applications.',
}

export const bazarrDescription = {
  en_US:
    'Optional. Fetches subtitles for titles that have none. Selected in Connect Apps.',
  es_ES:
    'Opcional. Obtiene subtítulos para los títulos que no los tienen. Se selecciona en Conectar aplicaciones.',
  de_DE:
    'Optional. Holt Untertitel für Titel, die keine haben. Auswahl unter Apps verbinden.',
  pl_PL:
    'Opcjonalne. Pobiera napisy do tytułów, które ich nie mają. Wybierane w Połącz aplikacje.',
  fr_FR:
    'Optionnel. Récupère les sous-titres des titres qui n’en ont pas. À sélectionner dans Connecter les applications.',
}

export const filebrowserDescription = {
  en_US:
    'Optional. Lets Vulgarr work on movies and shows kept in FileBrowser Quantum. Selected in Media Storage.',
  es_ES:
    'Opcional. Permite que Vulgarr trabaje con películas y series guardadas en FileBrowser Quantum. Se selecciona en Almacenamiento multimedia.',
  de_DE:
    'Optional. Ermöglicht Vulgarr, Filme und Serien in FileBrowser Quantum zu bearbeiten. Auswahl unter Medienspeicher.',
  pl_PL:
    'Opcjonalne. Pozwala Vulgarr pracować na filmach i serialach przechowywanych w FileBrowser Quantum. Wybierane w Magazyn multimediów.',
  fr_FR:
    'Optionnel. Permet à Vulgarr de traiter les films et séries conservés dans FileBrowser Quantum. À sélectionner dans Stockage des médias.',
}

export const nextexplorerDescription = {
  en_US:
    'Optional. Lets Vulgarr work on movies and shows kept in NextExplorer. Selected in Media Storage.',
  es_ES:
    'Opcional. Permite que Vulgarr trabaje con películas y series guardadas en NextExplorer. Se selecciona en Almacenamiento multimedia.',
  de_DE:
    'Optional. Ermöglicht Vulgarr, Filme und Serien in NextExplorer zu bearbeiten. Auswahl unter Medienspeicher.',
  pl_PL:
    'Opcjonalne. Pozwala Vulgarr pracować na filmach i serialach przechowywanych w NextExplorer. Wybierane w Magazyn multimediów.',
  fr_FR:
    'Optionnel. Permet à Vulgarr de traiter les films et séries conservés dans NextExplorer. À sélectionner dans Stockage des médias.',
}
