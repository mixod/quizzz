export type Difficulty = "EASY" | "MEDIUM" | "HARD";
export type QuizQuestion = {
  id: string;
  category: string;
  difficulty: Difficulty;
  questionText: string;
  options: [string, string, string, string];
  correctOption: "A" | "B" | "C" | "D";
  explanation: string;
};

const row = (
  category: string,
  difficulty: Difficulty,
  questionText: string,
  answer: string,
  wrong: [string, string, string],
  explanation: string,
): QuizQuestion => {
  const options = [answer, ...wrong].sort((a, b) => a.localeCompare(b, "en")) as [
    string, string, string, string,
  ];
  const correctOption = (["A", "B", "C", "D"] as const)[options.indexOf(answer)];
  return {
    id: `${category}-${questionText.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    category,
    difficulty,
    questionText,
    options,
    correctOption,
    explanation,
  };
};

export const questionBank: QuizQuestion[] = [
  row("Artists", "EASY", "Which singer is widely known by the honorific “Swar Samrat” in Nepal?", "Narayan Gopal", ["Aruna Lama", "Prem Dhoj Pradhan", "Tara Devi"], "Narayan Gopal is popularly honored as Nepal's “Swar Samrat,” or emperor of melody."),
  row("Artists", "EASY", "Who composed the music for Nepal's national anthem, “Sayaun Thunga Phulka”?", "Ambar Gurung", ["Nati Kaji", "Narayan Gopal", "Gopal Yonjan"], "The national anthem was composed by Ambar Gurung; its lyrics were written by Byakul Maila."),
  row("Artists", "EASY", "Who wrote the lyrics of Nepal's national anthem?", "Byakul Maila", ["Ambar Gurung", "Madhav Prasad Ghimire", "Dharma Raj Thapa"], "Byakul Maila wrote the lyrics of “Sayaun Thunga Phulka,” with music by Ambar Gurung."),
  row("Artists", "MEDIUM", "Which Nepali singer is known for devotional music and Buddhist chants?", "Ani Choying Drolma", ["Tara Devi", "Kunti Moktan", "Bishnu Majhi"], "Ani Choying Drolma is an internationally known Buddhist nun and singer of devotional music."),
  row("Artists", "MEDIUM", "Which singer is strongly associated with the song “Phool Ko Aankhama”?", "Ani Choying Drolma", ["Narayan Gopal", "Aruna Lama", "Raju Lama"], "“Phool Ko Aankhama” is among Ani Choying Drolma's best-known recordings."),
  row("Artists", "MEDIUM", "Which Nepali singer is often honored with the title “Swar Samragyi” (Empress of Melody)?", "Tara Devi", ["Aruna Lama", "Kunti Moktan", "Mira Rana"], "Tara Devi is widely honored as “Swar Samragyi,” or Empress of Melody."),
  row("Artists", "EASY", "Which vocalist is a celebrated figure in Nepali modern songs and known for “Pohor Saal Khushi Phatda”?", "Aruna Lama", ["Tara Devi", "Ani Choying Drolma", "Kunti Moktan"], "Aruna Lama's rendition of “Pohor Saal Khushi Phatda” is one of her signature songs."),
  row("Artists", "MEDIUM", "Which singer is associated with the classic song “Ghumti Ma Na Aau Hai”?", "Prem Dhoj Pradhan", ["Narayan Gopal", "Dharma Raj Thapa", "Nati Kaji"], "“Ghumti Ma Na Aau Hai” is a best-known song associated with Prem Dhoj Pradhan."),
  row("Artists", "HARD", "Which Nepali musician is known for work as a composer and arranger in both Nepali and Hindi film music?", "Ranjit Gazmer", ["Buddhi Pariyar", "Bishnu Majhi", "Raju Pariyar"], "Ranjit Gazmer is a Nepali musician and composer who worked extensively in Nepali and Hindi cinema."),
  row("Artists", "MEDIUM", "Which artist is one of the most recognized voices of Nepali modern song and ghazal?", "Narayan Gopal", ["Yama Buddha", "Raju Lama", "Laure"], "Narayan Gopal's body of modern songs and ghazals is central to Nepal's recorded music history."),
  row("Artists", "EASY", "Which singer is known for singing the Nepali song “Resham Firiri” in a widely popular recording?", "Buddhi Pariyar", ["Ani Choying Drolma", "Yama Buddha", "Tara Devi"], "Buddhi Pariyar is closely associated with a well-known recording of the folk song “Resham Firiri.”"),
  row("Artists", "MEDIUM", "Which Nepali singer is known for the song “Saili”?", "Hemant Rana", ["Bipul Chettri", "Raju Lama", "Sacar"], "Hemant Rana performed “Saili,” a widely recognized contemporary Nepali song."),
  row("Artists", "EASY", "Which singer is the lead vocalist of the band Mongolian Heart?", "Raju Lama", ["Amrit Gurung", "Rohit John Chettri", "Sacar"], "Raju Lama is the lead vocalist of the Nepali band Mongolian Heart."),
  row("Artists", "MEDIUM", "Which Nepali singer-songwriter is associated with the album “Sketches of Darjeeling”?", "Bipul Chettri", ["Sacar", "Hemant Rana", "Raju Lama"], "“Sketches of Darjeeling” is a studio album by singer-songwriter Bipul Chettri."),
  row("Artists", "HARD", "Which artist is known for blending Nepali folk influences with contemporary singer-songwriter music?", "Bipul Chettri", ["Laure", "Ani Choying Drolma", "Nati Kaji"], "Bipul Chettri's music is known for bringing Nepali folk textures into contemporary songwriting."),

  row("Songs", "EASY", "“Resham Firiri” is best described as which kind of Nepali song?", "A traditional folk song", ["A classical raga", "A hip-hop diss track", "A national anthem"], "“Resham Firiri” is a widely known Nepali folk song."),
  row("Songs", "MEDIUM", "Which singer is associated with the song “Euta Manche Ko Mayale Kati”?", "Narayan Gopal", ["Prem Dhoj Pradhan", "Buddhi Pariyar", "Raju Lama"], "“Euta Manche Ko Mayale Kati” is one of Narayan Gopal's well-known songs."),
  row("Songs", "MEDIUM", "Who performs the contemporary Nepali song “Syndicate”?", "Bipul Chettri", ["Hemant Rana", "Raju Lama", "Laure"], "“Syndicate” is a popular song by Nepali singer-songwriter Bipul Chettri."),
  row("Songs", "MEDIUM", "The song “Asaar” is associated with which Nepali singer-songwriter?", "Bipul Chettri", ["Narayan Gopal", "Yama Buddha", "Kunti Moktan"], "“Asaar” is a well-known song by Bipul Chettri."),
  row("Songs", "MEDIUM", "“Yo Samjhine Man Cha” is a classic song associated with which singer?", "Narayan Gopal", ["Tara Devi", "Aruna Lama", "Prem Dhoj Pradhan"], "Narayan Gopal's rendition of “Yo Samjhine Man Cha” remains a classic in Nepali modern music."),
  row("Songs", "EASY", "Which song is Nepal's national anthem?", "Sayaun Thunga Phulka", ["Resham Firiri", "Rato Ra Chandra Surya", "Ghumti Ma Na Aau Hai"], "“Sayaun Thunga Phulka” is the official national anthem of Nepal."),
  row("Songs", "MEDIUM", "“Pohor Saal Khushi Phatda” is widely associated with which Nepali vocalist?", "Aruna Lama", ["Tara Devi", "Mira Rana", "Ani Choying Drolma"], "Aruna Lama is strongly associated with this much-loved Nepali modern song."),
  row("Songs", "MEDIUM", "Which artist is associated with the song “Aama” in Nepali hip-hop?", "Yama Buddha", ["Laure", "Sacar", "Girish Khatiwada"], "Yama Buddha's “Aama” is a widely recognized Nepali hip-hop track."),
  row("Songs", "HARD", "Which Nepali artist released the song “Wildfire (Dadhelo)”?", "Bipul Chettri", ["Raju Lama", "Hemant Rana", "Yama Buddha"], "“Wildfire (Dadhelo)” is a song by Bipul Chettri."),
  row("Songs", "EASY", "“Kutu Ma Kutu” became widely known as a song from which industry?", "Nepali film music", ["Tibetan opera", "Classical dhrupad", "Newari devotional music"], "“Kutu Ma Kutu” is a popular song from Nepali cinema."),
  row("Songs", "MEDIUM", "Which singer is associated with “Herda Ramro Machhapuchhre”?", "Aruna Lama", ["Ani Choying Drolma", "Bishnu Majhi", "Kunti Moktan"], "“Herda Ramro Machhapuchhre” is among Aruna Lama's recognized songs."),
  row("Songs", "HARD", "“Rato Ra Chandra Surya” is a well-known patriotic song of which country?", "Nepal", ["Bhutan", "India", "Bangladesh"], "“Rato Ra Chandra Surya” is a patriotic song closely associated with Nepal."),
  row("Songs", "MEDIUM", "Which song by Yama Buddha is a tribute to a friend?", "Sathi", ["Syndicate", "Saili", "Resham Firiri"], "“Sathi” is one of Yama Buddha's best-known storytelling tracks."),
  row("Songs", "EASY", "What does the title “Asaar” refer to in the Nepali calendar?", "A month in the Nepali calendar", ["A Nepali musical instrument", "A folk dance", "A mountain range"], "Asaar is a month in the Nepali Bikram Sambat calendar and is also the title of Bipul Chettri's song."),
  row("Songs", "MEDIUM", "Which song title is a well-known Nepali folk refrain about a silk thread?", "Resham Firiri", ["Saili", "Aama", "Syndicate"], "“Resham Firiri” literally evokes a silk thread and is a classic folk refrain."),

  row("Nepali Bands", "EASY", "Which Nepali band is known for songs such as “Resham” and “Sa Karnali”?", "Nepathya", ["Albatross", "Cobweb", "Mukti and Revival"], "Nepathya is known for songs that bring Nepali folk influences to a broad audience."),
  row("Nepali Bands", "EASY", "Which band is known for combining Nepali folk traditions with contemporary rock?", "Nepathya", ["Kutumba", "Mongolian Heart", "The Axe"], "Nepathya's sound often combines folk elements with modern band arrangements."),
  row("Nepali Bands", "MEDIUM", "Which Kathmandu-based band is widely associated with the number 1974 AD?", "1974 AD", ["The Edge", "Cobweb", "Albatross"], "1974 AD is a Nepali band formed in Kathmandu and known for rock and pop music."),
  row("Nepali Bands", "MEDIUM", "Which group is a Nepali instrumental ensemble known for folk-inspired music?", "Kutumba", ["Yama Buddha", "Mongolian Heart", "The Axe"], "Kutumba is an instrumental ensemble whose work draws on Nepali folk sounds."),
  row("Nepali Bands", "MEDIUM", "Which Nepali band is associated with the song “Nischal”?", "Albatross", ["Nepathya", "Kutumba", "Mukti and Revival"], "“Nischal” is a known song by the Nepali rock band Albatross."),
  row("Nepali Bands", "EASY", "Mongolian Heart is best known as what kind of musical act?", "A Nepali band", ["A solo classical vocalist", "A folk instrument", "A music award"], "Mongolian Heart is a Nepali band led by singer Raju Lama."),
  row("Nepali Bands", "MEDIUM", "Which Nepali band has a name that combines a leader's name with “Revival”?", "Mukti and Revival", ["Mongolian Heart", "1974 AD", "The Edge"], "Mukti and Revival is a Nepali rock band led by guitarist Mukti Shakya."),
  row("Nepali Bands", "HARD", "Which Nepali band is associated with the song “Maryo ni Maryo”?", "Cobweb", ["Kutumba", "Albatross", "Nepathya"], "“Maryo ni Maryo” is among the songs associated with the Nepali band Cobweb."),
  row("Nepali Bands", "MEDIUM", "Which Nepali group is known for presenting traditional instruments in an instrumental ensemble?", "Kutumba", ["Albatross", "Cobweb", "Mongolian Heart"], "Kutumba's performances spotlight traditional instruments and instrumental arrangements."),
  row("Nepali Bands", "EASY", "Which band name is also a year written as four digits?", "1974 AD", ["Nepathya", "Cobweb", "The Edge"], "The Nepali band is named 1974 AD."),
  row("Nepali Bands", "MEDIUM", "Which of these is a Nepali rock band?", "Albatross", ["Kutumba", "Raju Lama", "Ani Choying Drolma"], "Albatross is a Nepali rock band."),
  row("Nepali Bands", "HARD", "Which Nepali band is often described as folk-rock?", "Nepathya", ["Cobweb", "The Axe", "Albatross"], "Nepathya is frequently described as a folk-rock band because of its blend of folk and rock sounds."),

  row("Nepali Folk Music", "EASY", "Which drum is a staple of Nepali folk music and commonly played by hand?", "Madal", ["Sarangi", "Bansuri", "Tungna"], "The madal is a hand drum heard across many forms of Nepali folk music."),
  row("Nepali Folk Music", "EASY", "Which Nepali folk instrument is a bowed string instrument?", "Sarangi", ["Madal", "Bansuri", "Damphu"], "The sarangi is a bowed string instrument with a prominent place in Nepali folk music."),
  row("Nepali Folk Music", "EASY", "Which instrument is a bamboo flute used in Nepali music?", "Bansuri", ["Madal", "Sarangi", "Jhyali"], "Bansuri is the Nepali name commonly used for a bamboo flute."),
  row("Nepali Folk Music", "MEDIUM", "Which instrument is particularly associated with Tamang musical traditions?", "Damphu", ["Madal", "Sarangi", "Panche baja"], "The damphu is closely associated with Tamang music and cultural traditions."),
  row("Nepali Folk Music", "MEDIUM", "The tungna is a traditional plucked string instrument associated especially with which community?", "Tamang", ["Tharu", "Newar", "Maithil"], "The tungna is a traditional string instrument associated with Tamang musical culture."),
  row("Nepali Folk Music", "MEDIUM", "What is “Panche Baja”?", "A traditional ensemble of five instruments", ["A five-beat dance", "A type of folk song", "A classical vocal scale"], "Panche Baja is a traditional ensemble of five instruments, often played at ceremonial occasions."),
  row("Nepali Folk Music", "EASY", "Which folk form is known for alternating vocal lines between singers?", "Call-and-response", ["Solo opera", "Instrumental fugue", "Gregorian chant"], "Call-and-response is a common performance pattern in many Nepali folk traditions."),
  row("Nepali Folk Music", "MEDIUM", "Which Newar percussion instrument is a large double-headed drum?", "Dhime", ["Tungna", "Sarangi", "Bansuri"], "Dhime is a large traditional drum used in Newar music and processions."),
  row("Nepali Folk Music", "HARD", "Which instrument is a small pair of cymbals often used in Nepali devotional and folk ensembles?", "Jhyali", ["Tungna", "Madal", "Sarangi"], "Jhyali are small cymbals used to keep time in many traditional ensembles."),
  row("Nepali Folk Music", "EASY", "Which Nepali folk song is often sung by travelers and is famous internationally?", "Resham Firiri", ["Aama", "Syndicate", "Sathi"], "“Resham Firiri” is among the best-known Nepali folk songs."),
  row("Nepali Folk Music", "MEDIUM", "Which instrument family does the sarangi belong to?", "Bowed strings", ["Drums", "Flutes", "Brass"], "A sarangi is played with a bow, making it a bowed string instrument."),
  row("Nepali Folk Music", "MEDIUM", "What role does the madal commonly play in Nepali folk ensembles?", "Providing rhythmic accompaniment", ["Providing only a drone", "Playing the melody with a bow", "Replacing the singers"], "The madal commonly provides the rhythmic pulse for Nepali folk songs and dances."),

  row("Lok Dohori", "EASY", "What is a defining feature of Lok Dohori performance?", "A musical exchange between singers", ["A solo flute performance", "A silent dance", "A purely instrumental march"], "Lok Dohori is known for a back-and-forth exchange of sung verses."),
  row("Lok Dohori", "MEDIUM", "Which instrument is commonly heard accompanying Lok Dohori singing?", "Madal", ["Electric guitar only", "Sitar only", "Bagpipe"], "The madal is a common rhythmic accompaniment in Lok Dohori."),
  row("Lok Dohori", "MEDIUM", "What is the usual vocal format of a Dohori exchange?", "Two sides take turns singing verses", ["One singer repeats a fixed chant alone", "A choir sings without turns", "Only instruments perform"], "Dohori is a duet-style exchange in which singers answer one another."),
  row("Lok Dohori", "EASY", "Which language is most commonly used in mainstream Nepali Lok Dohori songs?", "Nepali", ["Japanese", "French", "Arabic"], "Mainstream Lok Dohori recordings are commonly performed in Nepali."),
  row("Lok Dohori", "MEDIUM", "Which singer is widely recognized for Nepali Lok Dohori recordings?", "Bishnu Majhi", ["Ani Choying Drolma", "Tara Devi", "Sacar"], "Bishnu Majhi is a prominent singer associated with Lok Dohori."),
  row("Lok Dohori", "MEDIUM", "What does the “dohori” element in Lok Dohori emphasize?", "A two-way lyrical dialogue", ["A fixed instrumental solo", "A music-video format", "A recording studio"], "The word dohori points to a two-sided exchange, reflected in the song's alternating verses."),
  row("Lok Dohori", "HARD", "Which setting has traditionally been important for participatory folk song exchanges in Nepal?", "Community gatherings and fairs", ["Silent reading rooms", "Formal court trials", "Film editing suites"], "Folk song exchanges are part of community gatherings, fairs, and social occasions."),
  row("Lok Dohori", "EASY", "Which rhythm instrument often supports the vocal back-and-forth in Lok Dohori?", "Madal", ["Sarangi", "Bansuri", "Tungna"], "Madal is a familiar rhythmic foundation for Lok Dohori performances."),
  row("Lok Dohori", "MEDIUM", "Which phrase best describes the lyric style of a Dohori song?", "Improvised or responsive verses", ["A fixed wordless melody", "A spoken news bulletin", "A one-note drone"], "Dohori verses answer one another and may be improvised in performance."),
  row("Lok Dohori", "HARD", "Lok Dohori belongs to which broad musical tradition?", "Nepali folk music", ["Western opera", "K-pop", "Baroque chamber music"], "Lok Dohori is a popular form within Nepali folk music."),

  row("Nepali Rock", "EASY", "Which Nepali band is known for the song “Nischal” and a rock sound?", "Albatross", ["Kutumba", "Nepathya", "Mongolian Heart"], "Albatross is a Nepali rock band associated with “Nischal.”"),
  row("Nepali Rock", "MEDIUM", "Which band is associated with rock and blues influences in Nepali music?", "Mukti and Revival", ["Kutumba", "Mongolian Heart", "Ani Choying Drolma"], "Mukti and Revival is known for its rock and blues-influenced sound."),
  row("Nepali Rock", "EASY", "Which Nepali band blends folk themes with a rock-band format?", "Nepathya", ["Albatross", "Cobweb", "The Axe"], "Nepathya brings Nepali folk themes and instruments into a contemporary band sound."),
  row("Nepali Rock", "MEDIUM", "Which of these is the name of a Nepali rock band?", "Cobweb", ["Sarangi", "Panche Baja", "Tungna"], "Cobweb is a Nepali rock band."),
  row("Nepali Rock", "MEDIUM", "Which instrument is central to the sound of many rock bands?", "Electric guitar", ["Damphu only", "Jhyali only", "Tungna only"], "Electric guitar is a defining instrument in many rock-band arrangements."),
  row("Nepali Rock", "HARD", "Which Nepali band is known for the song “Maryo ni Maryo”?", "Cobweb", ["1974 AD", "Nepathya", "Kutumba"], "The song “Maryo ni Maryo” is associated with Cobweb."),
  row("Nepali Rock", "EASY", "1974 AD is a band from which country?", "Nepal", ["Sri Lanka", "Japan", "Bhutan"], "1974 AD is a Nepali band formed in Kathmandu."),
  row("Nepali Rock", "MEDIUM", "Which pair are both Nepali bands?", "Albatross and 1974 AD", ["Sarangi and Madal", "Tara Devi and Bansuri", "Asaar and Resham"], "Albatross and 1974 AD are both Nepali music groups."),
  row("Nepali Rock", "HARD", "What broad musical approach is associated with Nepathya?", "Folk-rock", ["Opera metal", "Electronic ambient only", "Baroque jazz"], "Nepathya is known for a folk-rock approach combining Nepali folk and contemporary rock."),
  row("Nepali Rock", "MEDIUM", "Which Nepali group is a folk-instrument ensemble rather than a conventional rock band?", "Kutumba", ["Albatross", "Cobweb", "The Axe"], "Kutumba is an instrumental ensemble centered on traditional Nepali instruments."),

  row("Nepali Hip-Hop", "EASY", "Which artist is widely regarded as a pioneer of Nepali hip-hop?", "Yama Buddha", ["Tara Devi", "Buddhi Pariyar", "Nati Kaji"], "Yama Buddha played a major role in bringing Nepali-language hip-hop to a wide audience."),
  row("Nepali Hip-Hop", "MEDIUM", "Which Nepali rapper released the well-known track “Sathi”?", "Yama Buddha", ["Laure", "Sacar", "Girish Khatiwada"], "“Sathi” is one of Yama Buddha's recognized storytelling tracks."),
  row("Nepali Hip-Hop", "MEDIUM", "Which artist is also known by the stage name Laure?", "Ashish Rana", ["Samir Ghising", "Anil Adhikari", "Raju Lama"], "Laure is the stage name of Nepali rapper Ashish Rana."),
  row("Nepali Hip-Hop", "MEDIUM", "Which rapper is known by the stage name VTEN?", "Samir Ghising", ["Ashish Rana", "Anil Adhikari", "Hemant Rana"], "VTEN is the stage name of Nepali rapper Samir Ghising."),
  row("Nepali Hip-Hop", "EASY", "Which artist is associated with Nepali rap and the track “Aama”?", "Yama Buddha", ["Mukti Shakya", "Ambar Gurung", "Bipul Chettri"], "Yama Buddha's track “Aama” is part of his well-known hip-hop catalogue."),
  row("Nepali Hip-Hop", "HARD", "What is a common characteristic of hip-hop music?", "Rhythmic spoken-word rap over a beat", ["Only bowed strings", "A wordless choral hymn", "A solo classical flute"], "Hip-hop commonly features rhythmic rap vocals over a beat."),
  row("Nepali Hip-Hop", "MEDIUM", "Which Nepali rapper is also known as Sacar?", "Sacar", ["Laure", "VTEN", "Yama Buddha"], "Sacar is a Nepali rapper and producer known by that stage name."),
  row("Nepali Hip-Hop", "HARD", "Which artist is often credited with helping popularize Nepali-language rap through “Nephop”?", "Yama Buddha", ["Narayan Gopal", "Prem Dhoj Pradhan", "Dharma Raj Thapa"], "Yama Buddha helped bring Nepali-language rap, often called Nephop, to mainstream audiences."),
  row("Nepali Hip-Hop", "MEDIUM", "What does the term “Nephop” refer to?", "Nepali hip-hop", ["Nepali classical dance", "A folk instrument", "A Himalayan festival"], "Nephop is a portmanteau commonly used for Nepali hip-hop."),
  row("Nepali Hip-Hop", "EASY", "Which of these is a Nepali rapper?", "Laure", ["Tara Devi", "Nati Kaji", "Aruna Lama"], "Laure is a Nepali rapper and performer."),

  row("Music History", "EASY", "In which year did Radio Nepal begin broadcasting?", "1951", ["1941", "1961", "1971"], "Radio Nepal began broadcasting in 1951, an important milestone for recorded and broadcast music."),
  row("Music History", "MEDIUM", "Which medium helped Nepali songs reach listeners nationwide before streaming?", "Radio broadcasts", ["Social media reels", "Podcasts only", "Music apps"], "Radio broadcasts were central to sharing music across Nepal before internet streaming."),
  row("Music History", "MEDIUM", "Which language is central to Nepal's national anthem “Sayaun Thunga Phulka”?", "Nepali", ["Newari only", "Tamang only", "English"], "The national anthem's lyrics are in Nepali."),
  row("Music History", "HARD", "In which year was Nepal's present national anthem adopted?", "2007", ["1990", "2001", "2015"], "Nepal adopted “Sayaun Thunga Phulka” as its national anthem in 2007."),
  row("Music History", "MEDIUM", "Who composed the music of Nepal's national anthem?", "Ambar Gurung", ["Nati Kaji", "Ranjit Gazmer", "Narayan Gopal"], "Ambar Gurung composed the music for the national anthem."),
  row("Music History", "EASY", "What is one important role of community folk music in Nepal?", "Passing songs and traditions between generations", ["Replacing every local language", "Preventing public celebrations", "Serving only as film music"], "Folk music helps communities preserve and pass on local stories and traditions."),
  row("Music History", "MEDIUM", "Which institution first brought regular radio broadcasting to Nepal?", "Radio Nepal", ["Nepal Television", "Nepal Academy of Fine Arts", "Nepal Airlines"], "Radio Nepal is the country's national radio broadcaster and began broadcasting in 1951."),
  row("Music History", "HARD", "Which lyricist wrote Nepal's national anthem?", "Byakul Maila", ["Ambar Gurung", "Madhav Prasad Ghimire", "Bairagi Kainla"], "Byakul Maila wrote the lyrics for “Sayaun Thunga Phulka.”"),
  row("Music History", "MEDIUM", "Which technology transformed the distribution of Nepali music in the streaming era?", "Internet streaming", ["Wax cylinders only", "Silent cinema", "Telegraph"], "Streaming made it possible to distribute Nepali music digitally to audiences around the world."),
  row("Music History", "EASY", "What does a music archive help preserve?", "Recordings and musical history", ["Only ticket prices", "Concert seating plans", "Unrelated sports results"], "Archives preserve recordings and information that document musical heritage."),

  row("Music by Decade", "EASY", "Which era is especially associated with the rise of Nepal's radio broadcasting?", "1950s", ["1920s", "1980s", "2010s"], "Radio Nepal began broadcasting in 1951, in the 1950s."),
  row("Music by Decade", "MEDIUM", "Radio Nepal's first broadcast took place in which decade?", "1950s", ["1930s", "1970s", "1990s"], "Radio Nepal began broadcasting in 1951, placing its start in the 1950s."),
  row("Music by Decade", "EASY", "Which decade includes the year 2007, when Nepal adopted its current national anthem?", "2000s", ["1980s", "1990s", "2010s"], "The year 2007 falls in the 2000s."),
  row("Music by Decade", "MEDIUM", "Which band name includes the year 1974?", "1974 AD", ["Nepathya", "Albatross", "Cobweb"], "The name 1974 AD includes the year 1974."),
  row("Music by Decade", "MEDIUM", "Which major change helped Nepali artists reach listeners abroad in the 2010s?", "Online music platforms", ["The invention of radio", "The first vinyl record", "The introduction of the madal"], "Online platforms expanded how contemporary Nepali music could reach a global audience."),
  row("Music by Decade", "HARD", "Which year belongs to the 1950s?", "1951", ["1948", "1960", "1974"], "1951 is in the decade from 1950 through 1959."),
  row("Music by Decade", "MEDIUM", "The current Nepali national anthem was adopted in which decade?", "2000s", ["1970s", "1980s", "1990s"], "The anthem was adopted in 2007, within the 2000s."),
  row("Music by Decade", "EASY", "The year 1974 falls in which decade?", "1970s", ["1950s", "1960s", "1980s"], "1974 is part of the 1970s."),
  row("Music by Decade", "MEDIUM", "Which period is most associated with the recent global spread of Nepali music via streaming?", "The 2010s and later", ["The 1930s", "The 1950s", "The 1970s"], "Digital platforms and streaming expanded global access to Nepali music in the 2010s and beyond."),
  row("Music by Decade", "HARD", "A music milestone dated 2007 belongs to which century?", "21st century", ["19th century", "20th century", "18th century"], "2007 is in the 21st century."),

  row("Albums and Awards", "MEDIUM", "Which artist released the album “Sketches of Darjeeling”?", "Bipul Chettri", ["Yama Buddha", "Narayan Gopal", "Raju Lama"], "“Sketches of Darjeeling” is an album by Bipul Chettri."),
  row("Albums and Awards", "EASY", "What does an album usually contain?", "A collection of recorded songs", ["A single concert ticket", "A musical instrument", "A rehearsal room"], "An album is a collection of music released together as one work."),
  row("Albums and Awards", "MEDIUM", "Which Nepali band released the album “Mero Desh”?", "Nepathya", ["Cobweb", "Kutumba", "Albatross"], "“Mero Desh” is an album by Nepathya."),
  row("Albums and Awards", "HARD", "Which music award category most directly recognizes an individual singer's recorded performance?", "Best Vocal Performance", ["Best Set Design", "Best Camera Lens", "Best Stadium"], "Vocal performance categories recognize a singer's recorded performance; award names vary by ceremony."),
  row("Albums and Awards", "MEDIUM", "What is the safest source for verifying a music award recipient?", "The award organizer's official record", ["An unsourced social post", "A guessed release date", "A fan-made playlist"], "Official award records are the appropriate source for verifying winners and achievements."),
  row("Albums and Awards", "EASY", "Which artist's discography includes the album “Sketches of Darjeeling”?", "Bipul Chettri", ["Tara Devi", "Laure", "Aruna Lama"], "Bipul Chettri released “Sketches of Darjeeling.”"),
  row("Albums and Awards", "HARD", "Why should award claims in a music quiz be checked against primary sources?", "To avoid repeating incorrect achievements", ["To make every quiz longer", "To change song genres", "To remove explanations"], "Checking primary records helps ensure award claims are accurate and not fabricated."),
  row("Albums and Awards", "MEDIUM", "What is a compilation album?", "A release collecting tracks, often from multiple recordings", ["A single live microphone", "A musical scale", "A concert venue"], "A compilation brings together previously released or selected tracks in one album."),
  row("Albums and Awards", "EASY", "Which artist is associated with the album “Sketches of Darjeeling” and the song “Syndicate”?", "Bipul Chettri", ["Raju Lama", "Yama Buddha", "Narayan Gopal"], "Both the album and the song are associated with Bipul Chettri."),
  row("Albums and Awards", "MEDIUM", "What information should be verified before publishing album trivia?", "Artist and release credits", ["The quiz author's favorite color", "A guessed sales number", "An invented award"], "Artist and release credits should be checked against reliable catalog or label sources."),
];

