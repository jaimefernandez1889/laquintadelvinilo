// Una canción por línea: Título|Artista|Año
const IN=`You're the One That I Want|John Travolta y Olivia Newton-John|1978
Vamos a la playa|Righeira|1983
Flashdance... What a Feeling|Irene Cara|1983
Footloose|Kenny Loggins|1984
Ghostbusters|Ray Parker Jr.|1984
Nothing Else Matters|Metallica|1991
Rhythm Is a Dancer|Snap!|1992
Freed from Desire|Gala|1996
Moves Like Jagger|Maroon 5 y Christina Aguilera|2011
Titanium|David Guetta y Sia|2011
Ai se eu te pego|Michel Teló|2011
Johnny B. Goode|Chuck Berry|1958
Nel blu dipinto di blu (Volare)|Domenico Modugno|1958
Stand by Me|Ben E. King|1961
Can't Help Falling in Love|Elvis Presley|1961
Twist and Shout|The Beatles|1963
(I Can't Get No) Satisfaction|The Rolling Stones|1965
Respect|Aretha Franklin|1967
Hey Jude|The Beatles|1968
Let It Be|The Beatles|1970
Imagine|John Lennon|1971
Waterloo|ABBA|1974
Bohemian Rhapsody|Queen|1975
Mamma Mia|ABBA|1975
Dancing Queen|ABBA|1976
Stayin' Alive|Bee Gees|1977
We Will Rock You|Queen|1977
I Will Survive|Gloria Gaynor|1978
Y.M.C.A.|Village People|1978
September|Earth, Wind & Fire|1978
Rasputin|Boney M.|1978
Highway to Hell|AC/DC|1979
Gloria|Umberto Tozzi|1979
Another Brick in the Wall|Pink Floyd|1979
Sarà perché ti amo|Ricchi e Poveri|1981
Thriller|Michael Jackson|1982
Eye of the Tiger|Survivor|1982
Africa|Toto|1982
Girls Just Want to Have Fun|Cyndi Lauper|1983
Every Breath You Take|The Police|1983
Sweet Dreams|Eurythmics|1983
Wake Me Up Before You Go-Go|Wham!|1984
Like a Virgin|Madonna|1984
The Final Countdown|Europe|1986
Livin' on a Prayer|Bon Jovi|1986
Sweet Child o' Mine|Guns N' Roses|1987
Never Gonna Give You Up|Rick Astley|1987
Like a Prayer|Madonna|1989
Smells Like Teen Spirit|Nirvana|1991
Losing My Religion|R.E.M.|1991
I Will Always Love You|Whitney Houston|1992
What Is Love|Haddaway|1993
The Rhythm of the Night|Corona|1993
Zombie|The Cranberries|1994
Wonderwall|Oasis|1995
Wannabe|Spice Girls|1996
Barbie Girl|Aqua|1997
My Heart Will Go On|Céline Dion|1997
Believe|Cher|1998
...Baby One More Time|Britney Spears|1998
Blue (Da Ba Dee)|Eiffel 65|1998
I Want It That Way|Backstreet Boys|1999
Mambo No. 5|Lou Bega|1999
Can't Get You Out of My Head|Kylie Minogue|2001
Lose Yourself|Eminem|2002
Crazy in Love|Beyoncé y Jay-Z|2003
Seven Nation Army|The White Stripes|2003
Hey Ya!|OutKast|2003
Dragostea din tei|O-Zone|2003
Crazy|Gnarls Barkley|2006
Umbrella|Rihanna|2007
Viva la vida|Coldplay|2008
Poker Face|Lady Gaga|2008
I Gotta Feeling|The Black Eyed Peas|2009
Bad Romance|Lady Gaga|2009
Rolling in the Deep|Adele|2010
Somebody That I Used to Know|Gotye|2011
Gangnam Style|PSY|2012
Wake Me Up|Avicii|2013
Happy|Pharrell Williams|2013
Get Lucky|Daft Punk|2013
Uptown Funk|Mark Ronson y Bruno Mars|2014
Hello|Adele|2015
Shape of You|Ed Sheeran|2017
Dance Monkey|Tones and I|2019
Blinding Lights|The Weeknd|2019
Bad Guy|Billie Eilish|2019
Zitti e buoni|Måneskin|2021
As It Was|Harry Styles|2022
Flowers|Miley Cyrus|2023
Espresso|Sabrina Carpenter|2024
Golden|HUNTR/X|2025`;
const ES=`Quince años tiene mi amor|Dúo Dinámico|1960
Te quiero, te quiero|Nino Bravo|1970
Un ramito de violetas|Cecilia|1975
Don Diablo|Miguel Bosé|1980
Amante bandido|Miguel Bosé|1984
Resistiré|Dúo Dinámico|1988
El chiringuito|Georgie Dann|1988
Voy a pasármelo bien|Hombres G|1989
Soldados del amor|Olé Olé|1990
Bailar pegados|Sergio Dalma|1991
Tractor amarillo|Zapato Veloz|1992
Desesperada|Marta Sánchez|1993
La barbacoa|Georgie Dann|1994
Lo echamos a suertes|Ella Baila Sola|1996
Carolina|M-Clan|1999
La bomba|King África|2000
Sin miedo a nada|Álex Ubago|2001
Ave María|David Bisbal|2002
Torero|Chayanne|2002
Soldadito marinero|Fito & Fitipaldis|2003
Bulería|David Bisbal|2004
Princesas|Pereza|2005
Por la boca vive el pez|Fito & Fitipaldis|2006
La gozadera|Gente de Zona y Marc Anthony|2015
Sofía|Álvaro Soler|2016
Lo malo|Aitana y Ana Guerra|2018
Todo de ti|Rauw Alejandro|2021
Pepas|Farruko|2021
La chica ye-yé|Concha Velasco|1965
Black Is Black|Los Bravos|1966
Mi gran noche|Raphael|1967
La, la, la|Massiel|1968
Un rayo de sol|Los Diablos|1970
Mediterráneo|Joan Manuel Serrat|1971
Soy rebelde|Jeanette|1971
Libre|Nino Bravo|1972
Un beso y una flor|Nino Bravo|1972
Eva María|Fórmula V|1973
Eres tú|Mocedades|1973
Porque te vas|Jeanette|1974
Soy un truhán, soy un señor|Julio Iglesias|1977
Gavilán o paloma|Pablo Abraira|1977
Vivir así es morir de amor|Camilo Sesto|1978
Pedro Navaja|Rubén Blades|1978
Chica de ayer|Nacha Pop|1980
Hoy no me puedo levantar|Mecano|1981
Maneras de vivir|Leño|1981
Como una ola|Rocío Jurado|1981
Bailando|Alaska y los Pegamoides|1982
Ni tú ni nadie|Alaska y Dinarama|1984
Escuela de calor|Radio Futura|1984
Venezia|Hombres G|1985
Devuélveme a mi chica|Hombres G|1985
A quién le importa|Alaska y Dinarama|1986
Hijo de la Luna|Mecano|1986
Me cuesta tanto olvidarte|Mecano|1986
Cien gaviotas|Duncan Dhu|1986
La puerta de Alcalá|Ana Belén y Víctor Manuel|1986
Insurrección|El Último de la Fila|1986
Bamboleo|Gipsy Kings|1987
Mujer contra mujer|Mecano|1988
Entre dos tierras|Héroes del Silencio|1990
De música ligera|Soda Stereo|1990
La bilirrubina|Juan Luis Guerra|1990
Rayando el sol|Maná|1990
Chiquilla|Seguridad Social|1991
Y nos dieron las diez|Joaquín Sabina|1992
Macarena|Los del Río|1993
La chispa adecuada|Héroes del Silencio|1995
Estoy aquí|Shakira|1995
La flaca|Jarabe de Palo|1996
Corazón partío|Alejandro Sanz|1997
Flaca|Andrés Calamaro|1997
Cuéntame al oído|La Oreja de Van Gogh|1998
Suavemente|Elvis Crespo|1998
Livin' la vida loca|Ricky Martin|1999
La playa|La Oreja de Van Gogh|2000
Fiesta pagana|Mägo de Oz|2000
Color esperanza|Diego Torres|2001
Aserejé|Las Ketchup|2002
Europe's Living a Celebration|Rosa|2002
Obsesión|Aventura|2002
Rosas|La Oreja de Van Gogh|2003
Antes muerta que sencilla|María Isabel|2004
La camisa negra|Juanes|2004
Gasolina|Daddy Yankee|2004
Zapatillas|El Canto del Loco|2005
Caminando por la vida|Melendi|2005
La tortura|Shakira y Alejandro Sanz|2005
Hips Don't Lie|Shakira|2006
Peter Pan|El Canto del Loco|2008
Colgando en tus manos|Carlos Baute y Marta Sánchez|2008
Solamente tú|Pablo Alborán|2010
Waka Waka|Shakira|2010
Danza Kuduro|Don Omar y Lucenzo|2010
Vivir mi vida|Marc Anthony|2013
Bailando|Enrique Iglesias|2014
Despacito|Luis Fonsi y Daddy Yankee|2017
Malamente|Rosalía|2018
Con altura|Rosalía y J Balvin|2019
Tusa|Karol G y Nicki Minaj|2019
Tú me dejaste de querer|C. Tangana|2020
Dákiti|Bad Bunny y Jhayco|2020
Despechá|Rosalía|2022
Music Sessions 52 (Quédate)|Bizarrap y Quevedo|2022
Tití me preguntó|Bad Bunny|2022
Provenza|Karol G|2022
Music Sessions 53|Bizarrap y Shakira|2023
DtMF|Bad Bunny|2025`;
const NA=`White Christmas|Bing Crosby|1942
Jingle Bell Rock|Bobby Helms|1957
Feliz Navidad|José Feliciano|1970
Happy Xmas (War Is Over)|John Lennon y Yoko Ono|1971
Last Christmas|Wham!|1984
Do They Know It's Christmas?|Band Aid|1984
All I Want for Christmas Is You|Mariah Carey|1994`;
const parse=t=>t.split('\n').map(l=>l.split(/[|;]/).map(x=>x.trim())).filter(a=>a[0]&&a[1]&&/^(1[89]|20)\d\d$/.test(a[2])).map(([t,a,y])=>({t,a,y:+y}));
const PACK={es:['En español',ES],in:['Internacional',IN],na:['Navidad',NA]};
const SNAIL=`<svg viewBox="0 0 160 130" role="img" aria-label="Caracol con un vinilo por concha"><ellipse cx="80" cy="121" rx="72" ry="6" fill="#18323f" opacity=".2"/><path d="M8 118Q30 98 70 100Q108 104 112 70Q114 48 130 48Q149 50 147 72Q146 118 104 119Z" fill="#ff8f6b"/><path d="M8 118Q60 110 104 113Q136 110 147 76Q146 118 104 119Z" fill="#d3263f" opacity=".45"/><path d="M127 50L120 24M139 51L146 26" stroke="#ff8f6b" stroke-width="6" stroke-linecap="round"/><circle cx="120" cy="22" r="8" fill="#fff"/><circle cx="146" cy="24" r="8" fill="#fff"/><circle cx="122" cy="23" r="3.5" fill="#18323f"/><circle cx="148" cy="25" r="3.5" fill="#18323f"/><path d="M126 77Q134 85 141 75" fill="none" stroke="#18323f" stroke-width="3" stroke-linecap="round"/><circle cx="62" cy="62" r="49" fill="#18323f"/><g fill="none" stroke="#4d7180" stroke-width="1.5"><circle cx="62" cy="62" r="42"/><circle cx="62" cy="62" r="35"/><circle cx="62" cy="62" r="28"/></g><path d="M62 62L29 29A47 47 0 0 1 50 17Z" fill="#fff" opacity=".18"/><circle cx="62" cy="62" r="19" fill="#08707c"/><circle cx="62" cy="62" r="4" fill="#ffc83a"/></svg>`;
