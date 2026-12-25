// Listas de canciones. Una por línea: Título|Artista|Año

const INTERNACIONAL = `
Rock Around the Clock|Bill Haley|1954
Jailhouse Rock|Elvis Presley|1957
Diana|Paul Anka|1957
Johnny B. Goode|Chuck Berry|1958
Nel blu dipinto di blu (Volare)|Domenico Modugno|1958
Oh! Carol|Neil Sedaka|1959
Stand by Me|Ben E. King|1961
Can't Help Falling in Love|Elvis Presley|1961
Let's Twist Again|Chubby Checker|1961
Love Me Do|The Beatles|1962
Twist and Shout|The Beatles|1963
She Loves You|The Beatles|1963
A Hard Day's Night|The Beatles|1964
Oh, Pretty Woman|Roy Orbison|1964
(I Can't Get No) Satisfaction|The Rolling Stones|1965
Yesterday|The Beatles|1965
Help!|The Beatles|1965
Il mondo|Jimmy Fontana|1965
Yellow Submarine|The Beatles|1966
Paint It Black|The Rolling Stones|1966
Good Vibrations|The Beach Boys|1966
Respect|Aretha Franklin|1967
All You Need Is Love|The Beatles|1967
Light My Fire|The Doors|1967
A Whiter Shade of Pale|Procol Harum|1967
What a Wonderful World|Louis Armstrong|1967
Hey Jude|The Beatles|1968
Mrs. Robinson|Simon & Garfunkel|1968
Born to Be Wild|Steppenwolf|1968
Azzurro|Adriano Celentano|1968
Here Comes the Sun|The Beatles|1969
Sugar, Sugar|The Archies|1969
My Way|Frank Sinatra|1969
Proud Mary|Creedence Clearwater Revival|1969
Space Oddity|David Bowie|1969
Let It Be|The Beatles|1970
Bridge over Troubled Water|Simon & Garfunkel|1970
ABC|The Jackson 5|1970
Your Song|Elton John|1970
Imagine|John Lennon|1971
Stairway to Heaven|Led Zeppelin|1971
Rocket Man|Elton John|1972
Angie|The Rolling Stones|1973
Killing Me Softly with His Song|Roberta Flack|1973
Jolene|Dolly Parton|1973
Waterloo|ABBA|1974
Kung Fu Fighting|Carl Douglas|1974
Bohemian Rhapsody|Queen|1975
Mamma Mia|ABBA|1975
Dancing Queen|ABBA|1976
Daddy Cool|Boney M.|1976
Fernando|ABBA|1976
Stayin' Alive|Bee Gees|1977
We Will Rock You|Queen|1977
We Are the Champions|Queen|1977
I Feel Love|Donna Summer|1977
Ti amo|Umberto Tozzi|1977
You're the One That I Want|John Travolta y Olivia Newton-John|1978
I Will Survive|Gloria Gaynor|1978
Y.M.C.A.|Village People|1978
September|Earth, Wind & Fire|1978
Rasputin|Boney M.|1978
Tu|Umberto Tozzi|1978
Rivers of Babylon|Boney M.|1978
Le Freak|Chic|1978
Roxanne|The Police|1978
Sultans of Swing|Dire Straits|1978
Highway to Hell|AC/DC|1979
Gloria|Umberto Tozzi|1979
Another Brick in the Wall|Pink Floyd|1979
Message in a Bottle|The Police|1979
Gimme! Gimme! Gimme!|ABBA|1979
Chiquitita|ABBA|1979
Video Killed the Radio Star|The Buggles|1979
Don't Stop 'Til You Get Enough|Michael Jackson|1979
London Calling|The Clash|1979
Crazy Little Thing Called Love|Queen|1979
The Winner Takes It All|ABBA|1980
Super Trouper|ABBA|1980
Back in Black|AC/DC|1980
Funkytown|Lipps Inc.|1980
Sarà perché ti amo|Ricchi e Poveri|1981
Under Pressure|Queen y David Bowie|1981
Thriller|Michael Jackson|1982
Eye of the Tiger|Survivor|1982
Africa|Toto|1982
Felicità|Al Bano y Romina Power|1982
Do You Really Want to Hurt Me|Culture Club|1982
Vamos a la playa|Righeira|1983
Flashdance... What a Feeling|Irene Cara|1983
Girls Just Want to Have Fun|Cyndi Lauper|1983
Every Breath You Take|The Police|1983
Sweet Dreams|Eurythmics|1983
Let's Dance|David Bowie|1983
Total Eclipse of the Heart|Bonnie Tyler|1983
Karma Chameleon|Culture Club|1983
99 Luftballons|Nena|1983
L'italiano|Toto Cutugno|1983
I Like Chopin|Gazebo|1983
Footloose|Kenny Loggins|1984
Ghostbusters|Ray Parker Jr.|1984
Wake Me Up Before You Go-Go|Wham!|1984
Like a Virgin|Madonna|1984
Radio Ga Ga|Queen|1984
I Want to Break Free|Queen|1984
Born in the U.S.A.|Bruce Springsteen|1984
Purple Rain|Prince|1984
I Just Called to Say I Love You|Stevie Wonder|1984
What's Love Got to Do with It|Tina Turner|1984
Forever Young|Alphaville|1984
Big in Japan|Alphaville|1984
You're My Heart, You're My Soul|Modern Talking|1984
Cheri, Cheri Lady|Modern Talking|1985
We Are the World|USA for Africa|1985
Money for Nothing|Dire Straits|1985
Into the Groove|Madonna|1985
Everybody Wants to Rule the World|Tears for Fears|1985
Running Up That Hill|Kate Bush|1985
The Final Countdown|Europe|1986
Livin' on a Prayer|Bon Jovi|1986
A Kind of Magic|Queen|1986
Papa Don't Preach|Madonna|1986
Walk Like an Egyptian|The Bangles|1986
Kiss|Prince|1986
Touch Me|Samantha Fox|1986
Voyage, voyage|Desireless|1986
Sweet Child o' Mine|Guns N' Roses|1987
Never Gonna Give You Up|Rick Astley|1987
With or Without You|U2|1987
I Wanna Dance with Somebody|Whitney Houston|1987
(I've Had) The Time of My Life|Bill Medley y Jennifer Warnes|1987
Bad|Michael Jackson|1987
La bamba|Los Lobos|1987
Boys (Summertime Love)|Sabrina|1987
Don't Worry, Be Happy|Bobby McFerrin|1988
Fast Car|Tracy Chapman|1988
Like a Prayer|Madonna|1989
Lambada|Kaoma|1989
Another Day in Paradise|Phil Collins|1989
Pump Up the Jam|Technotronic|1989
Ride on Time|Black Box|1989
Vogue|Madonna|1990
Nothing Compares 2 U|Sinéad O'Connor|1990
U Can't Touch This|MC Hammer|1990
Ice Ice Baby|Vanilla Ice|1990
Wind of Change|Scorpions|1990
Nothing Else Matters|Metallica|1991
Smells Like Teen Spirit|Nirvana|1991
Losing My Religion|R.E.M.|1991
Enter Sandman|Metallica|1991
Black or White|Michael Jackson|1991
(Everything I Do) I Do It for You|Bryan Adams|1991
November Rain|Guns N' Roses|1991
The Show Must Go On|Queen|1991
Joyride|Roxette|1991
One|U2|1991
Rhythm Is a Dancer|Snap!|1992
I Will Always Love You|Whitney Houston|1992
It's My Life|Dr. Alban|1992
All That She Wants|Ace of Base|1992
Creep|Radiohead|1992
What Is Love|Haddaway|1993
The Rhythm of the Night|Corona|1993
Mr. Vain|Culture Beat|1993
Zombie|The Cranberries|1994
Scatman|Scatman John|1994
Cotton Eye Joe|Rednex|1994
Basket Case|Green Day|1994
Streets of Philadelphia|Bruce Springsteen|1994
Wonderwall|Oasis|1995
Gangsta's Paradise|Coolio|1995
Children|Robert Miles|1995
Lemon Tree|Fool's Garden|1995
Ironic|Alanis Morissette|1995
Don't Look Back in Anger|Oasis|1995
Con te partirò|Andrea Bocelli|1995
Freed from Desire|Gala|1996
Wannabe|Spice Girls|1996
Barbie Girl|Aqua|1997
My Heart Will Go On|Céline Dion|1997
Bitter Sweet Symphony|The Verve|1997
Torn|Natalie Imbruglia|1997
Tubthumping|Chumbawamba|1997
Everybody (Backstreet's Back)|Backstreet Boys|1997
Angels|Robbie Williams|1997
Around the World|Daft Punk|1997
Believe|Cher|1998
...Baby One More Time|Britney Spears|1998
Blue (Da Ba Dee)|Eiffel 65|1998
Iris|Goo Goo Dolls|1998
Music Sounds Better with You|Stardust|1998
I Want It That Way|Backstreet Boys|1999
Mambo No. 5|Lou Bega|1999
Genie in a Bottle|Christina Aguilera|1999
Californication|Red Hot Chili Peppers|1999
Smooth|Santana y Rob Thomas|1999
Sex Bomb|Tom Jones|1999
Oops!... I Did It Again|Britney Spears|2000
It's My Life|Bon Jovi|2000
Beautiful Day|U2|2000
Yellow|Coldplay|2000
In the End|Linkin Park|2000
Rock DJ|Robbie Williams|2000
One More Time|Daft Punk|2000
Can't Get You Out of My Head|Kylie Minogue|2001
Clint Eastwood|Gorillaz|2001
Murder on the Dancefloor|Sophie Ellis-Bextor|2001
Lose Yourself|Eminem|2002
Complicated|Avril Lavigne|2002
Without Me|Eminem|2002
The Scientist|Coldplay|2002
Crazy in Love|Beyoncé y Jay-Z|2003
Seven Nation Army|The White Stripes|2003
Hey Ya!|OutKast|2003
Dragostea din tei|O-Zone|2003
Where Is the Love?|The Black Eyed Peas|2003
Bring Me to Life|Evanescence|2003
Mr. Brightside|The Killers|2003
Yeah!|Usher|2004
Boulevard of Broken Dreams|Green Day|2004
Feel Good Inc.|Gorillaz|2005
Fix You|Coldplay|2005
Hung Up|Madonna|2005
Axel F|Crazy Frog|2005
Crazy|Gnarls Barkley|2006
Rehab|Amy Winehouse|2006
Back to Black|Amy Winehouse|2006
SexyBack|Justin Timberlake|2006
Umbrella|Rihanna|2007
Grace Kelly|Mika|2007
No One|Alicia Keys|2007
Viva la vida|Coldplay|2008
Poker Face|Lady Gaga|2008
Just Dance|Lady Gaga|2008
I Kissed a Girl|Katy Perry|2008
Hot n Cold|Katy Perry|2008
Single Ladies|Beyoncé|2008
Halo|Beyoncé|2008
Use Somebody|Kings of Leon|2008
I'm Yours|Jason Mraz|2008
I Gotta Feeling|The Black Eyed Peas|2009
Bad Romance|Lady Gaga|2009
Empire State of Mind|Jay-Z y Alicia Keys|2009
When Love Takes Over|David Guetta y Kelly Rowland|2009
Rolling in the Deep|Adele|2010
Firework|Katy Perry|2010
California Gurls|Katy Perry|2010
Only Girl|Rihanna|2010
Love the Way You Lie|Eminem y Rihanna|2010
Just the Way You Are|Bruno Mars|2010
We No Speak Americano|Yolanda Be Cool|2010
Moves Like Jagger|Maroon 5 y Christina Aguilera|2011
Titanium|David Guetta y Sia|2011
Ai se eu te pego|Michel Teló|2011
Somebody That I Used to Know|Gotye|2011
Someone Like You|Adele|2011
Party Rock Anthem|LMFAO|2011
We Found Love|Rihanna|2011
On the Floor|Jennifer Lopez y Pitbull|2011
Give Me Everything|Pitbull|2011
Levels|Avicii|2011
Paradise|Coldplay|2011
Call Me Maybe|Carly Rae Jepsen|2011
Gangnam Style|PSY|2012
Diamonds|Rihanna|2012
Locked Out of Heaven|Bruno Mars|2012
Don't You Worry Child|Swedish House Mafia|2012
Let Her Go|Passenger|2012
Radioactive|Imagine Dragons|2012
Wake Me Up|Avicii|2013
Happy|Pharrell Williams|2013
Get Lucky|Daft Punk|2013
Roar|Katy Perry|2013
Wrecking Ball|Miley Cyrus|2013
Royals|Lorde|2013
Counting Stars|OneRepublic|2013
Take Me to Church|Hozier|2013
Uptown Funk|Mark Ronson y Bruno Mars|2014
Chandelier|Sia|2014
Shake It Off|Taylor Swift|2014
All About That Bass|Meghan Trainor|2014
Thinking Out Loud|Ed Sheeran|2014
Hello|Adele|2015
Lean On|Major Lazer y DJ Snake|2015
Sorry|Justin Bieber|2015
Can't Stop the Feeling!|Justin Timberlake|2016
Closer|The Chainsmokers y Halsey|2016
Starboy|The Weeknd|2016
Shape of You|Ed Sheeran|2017
Perfect|Ed Sheeran|2017
Havana|Camila Cabello|2017
New Rules|Dua Lipa|2017
Believer|Imagine Dragons|2017
Shallow|Lady Gaga y Bradley Cooper|2018
Someone You Loved|Lewis Capaldi|2018
Dance Monkey|Tones and I|2019
Blinding Lights|The Weeknd|2019
Bad Guy|Billie Eilish|2019
Don't Start Now|Dua Lipa|2019
Señorita|Shawn Mendes y Camila Cabello|2019
Watermelon Sugar|Harry Styles|2019
Zitti e buoni|Måneskin|2021
Drivers License|Olivia Rodrigo|2021
Stay|The Kid LAROI y Justin Bieber|2021
Easy on Me|Adele|2021
As It Was|Harry Styles|2022
Anti-Hero|Taylor Swift|2022
I'm Good (Blue)|David Guetta y Bebe Rexha|2022
Flowers|Miley Cyrus|2023
Houdini|Dua Lipa|2023
Espresso|Sabrina Carpenter|2024
Beautiful Things|Benson Boone|2024
Birds of a Feather|Billie Eilish|2024
Die With a Smile|Lady Gaga y Bruno Mars|2024
APT.|ROSÉ y Bruno Mars|2024
Golden|HUNTR/X|2025
Ordinary|Alex Warren|2025
The Fate of Ophelia|Taylor Swift|2025
`;

const EN_ESPANOL = `
Quince años tiene mi amor|Dúo Dinámico|1960
Flamenco|Los Brincos|1964
La chica ye-yé|Concha Velasco|1965
Black Is Black|Los Bravos|1966
Un sorbito de champán|Los Brincos|1966
Yo soy aquel|Raphael|1966
Mi gran noche|Raphael|1967
Lola|Los Brincos|1967
Digan lo que digan|Raphael|1967
La, la, la|Massiel|1968
Las flechas del amor|Karina|1968
La vida sigue igual|Julio Iglesias|1968
Get on Your Knees|Los Canarios|1968
Cuéntame|Fórmula V|1969
El baúl de los recuerdos|Karina|1969
Vivo cantando|Salomé|1969
María Isabel|Los Payos|1969
Mi carro|Manolo Escobar|1969
Penélope|Joan Manuel Serrat|1969
Cantares|Joan Manuel Serrat|1969
Te quiero, te quiero|Nino Bravo|1970
Un rayo de sol|Los Diablos|1970
Mediterráneo|Joan Manuel Serrat|1971
Soy rebelde|Jeanette|1971
Algo de mí|Camilo Sesto|1971
En un mundo nuevo|Karina|1971
Libre|Nino Bravo|1972
Un beso y una flor|Nino Bravo|1972
Eva María|Fórmula V|1973
Eres tú|Mocedades|1973
Y viva España|Manolo Escobar|1973
Te estoy amando locamente|Las Grecas|1973
Porque te vas|Jeanette|1974
La fiesta de Blas|Fórmula V|1974
Tómame o déjame|Mocedades|1974
¿Quieres ser mi amante?|Camilo Sesto|1974
Un ramito de violetas|Cecilia|1975
Melina|Camilo Sesto|1975
Saca el güisqui, cheli|Desmadre 75|1975
Abre la puerta|Triana|1975
Libertad sin ira|Jarcha|1976
La Ramona|Fernando Esteso|1976
Soy un truhán, soy un señor|Julio Iglesias|1977
Gavilán o paloma|Pablo Abraira|1977
Linda|Miguel Bosé|1977
Vivir así es morir de amor|Camilo Sesto|1978
Pedro Navaja|Rubén Blades|1978
La leyenda del tiempo|Camarón de la Isla|1979
Rock and roll en la plaza del pueblo|Tequila|1979
Don Diablo|Miguel Bosé|1980
Chica de ayer|Nacha Pop|1980
Perdóname|Camilo Sesto|1980
Hey|Julio Iglesias|1980
Santa Lucía|Miguel Ríos|1980
No dudaría|Antonio Flores|1980
Enamorado de la moda juvenil|Radio Futura|1980
Groenlandia|Los Zombies|1980
Pongamos que hablo de Madrid|Joaquín Sabina|1980
Hoy no me puedo levantar|Mecano|1981
Maneras de vivir|Leño|1981
Como una ola|Rocío Jurado|1981
De niña a mujer|Julio Iglesias|1981
Como el agua|Camarón de la Isla|1981
Bailando|Alaska y los Pegamoides|1982
Bienvenidos|Miguel Ríos|1982
Maquillaje|Mecano|1982
Amor de hombre|Mocedades|1982
Barco a Venus|Mecano|1983
Cadillac solitario|Loquillo y Trogloditas|1983
Perlas ensangrentadas|Alaska y Dinarama|1983
Malos tiempos para la lírica|Golpes Bajos|1983
No controles|Olé Olé|1983
Embrujada|Tino Casal|1983
Mil horas|Los Abuelos de la Nada|1983
Amante bandido|Miguel Bosé|1984
Ni tú ni nadie|Alaska y Dinarama|1984
Escuela de calor|Radio Futura|1984
Lobo-hombre en París|La Unión|1984
Venezia|Hombres G|1985
Devuélveme a mi chica|Hombres G|1985
Marinero de luces|Isabel Pantoja|1985
Princesa|Joaquín Sabina|1985
Bailaré sobre tu tumba|Siniestro Total|1985
A quién le importa|Alaska y Dinarama|1986
Hijo de la Luna|Mecano|1986
Me cuesta tanto olvidarte|Mecano|1986
Cien gaviotas|Duncan Dhu|1986
La puerta de Alcalá|Ana Belén y Víctor Manuel|1986
Insurrección|El Último de la Fila|1986
Cruz de navajas|Mecano|1986
Al calor del amor en un bar|Gabinete Caligari|1986
Persiana americana|Soda Stereo|1986
Bamboleo|Gipsy Kings|1987
En algún lugar|Duncan Dhu|1987
Camino Soria|Gabinete Caligari|1987
Resistiré|Dúo Dinámico|1988
El chiringuito|Georgie Dann|1988
Mujer contra mujer|Mecano|1988
Eloise|Tino Casal|1988
Sabor de amor|Danza Invisible|1988
No hay marcha en Nueva York|Mecano|1988
Cuando brille el sol|La Guardia|1988
Así fue|Isabel Pantoja|1988
¿Quién me ha robado el mes de abril?|Joaquín Sabina|1988
Devórame otra vez|Lalo Rodríguez|1988
Voy a pasármelo bien|Hombres G|1989
Aquí no hay playa|The Refrescos|1989
La culpa fue del cha-cha-chá|Gabinete Caligari|1989
El límite|La Frontera|1989
Se me enamora el alma|Isabel Pantoja|1989
Ojalá que llueva café|Juan Luis Guerra|1989
La chica de humo|Emmanuel|1989
Soldados del amor|Olé Olé|1990
Entre dos tierras|Héroes del Silencio|1990
De música ligera|Soda Stereo|1990
La bilirrubina|Juan Luis Guerra|1990
Rayando el sol|Maná|1990
Bandido|Azúcar Moreno|1990
Veneno en la piel|Radio Futura|1990
Boig per tu|Sau|1990
Burbujas de amor|Juan Luis Guerra|1990
Bailar pegados|Sergio Dalma|1991
Chiquilla|Seguridad Social|1991
El 7 de septiembre|Mecano|1991
Cómo hemos cambiado|Presuntos Implicados|1991
Pisando fuerte|Alejandro Sanz|1991
Ojos de gata|Los Secretos|1991
Sopa de caracol|Banda Blanca|1991
Tractor amarillo|Zapato Veloz|1992
Y nos dieron las diez|Joaquín Sabina|1992
Mi gato|Rosario|1992
Voy en un coche|Cristina y Los Subterráneos|1992
Echo de menos|Kiko Veneno|1992
Oye mi amor|Maná|1992
Desesperada|Marta Sánchez|1993
Macarena|Los del Río|1993
La gota fría|Carlos Vives|1993
Matador|Los Fabulosos Cadillacs|1993
Mi tierra|Gloria Estefan|1993
La barbacoa|Georgie Dann|1994
Siete vidas|Antonio Flores|1994
Amores extraños|Laura Pausini|1994
Lágrimas de amor|Camela|1994
La chispa adecuada|Héroes del Silencio|1995
Estoy aquí|Shakira|1995
Pero a tu lado|Los Secretos|1995
Vuelve conmigo|Anabel Conde|1995
María|Ricky Martin|1995
Experiencia religiosa|Enrique Iglesias|1995
El venao|Los Cantantes|1995
Lo echamos a suertes|Ella Baila Sola|1996
La flaca|Jarabe de Palo|1996
So payaso|Extremoduro|1996
El talismán|Rosana|1996
Si tú no estás aquí|Rosana|1996
Contigo|Joaquín Sabina|1996
La cosa más bella|Eros Ramazzotti|1996
Corazón partío|Alejandro Sanz|1997
Flaca|Andrés Calamaro|1997
¿Y si fuera ella?|Alejandro Sanz|1997
Amiga mía|Alejandro Sanz|1997
En el muelle de San Blas|Maná|1997
Clavado en un bar|Maná|1997
Cuéntame al oído|La Oreja de Van Gogh|1998
Suavemente|Elvis Crespo|1998
Soñaré|La Oreja de Van Gogh|1998
Depende|Jarabe de Palo|1998
Salir|Extremoduro|1998
Aprendiz|Malú|1998
Ciega, sordomuda|Shakira|1998
Ojos así|Shakira|1998
La copa de la vida|Ricky Martin|1998
La vida es un carnaval|Celia Cruz|1998
Carolina|M-Clan|1999
Livin' la vida loca|Ricky Martin|1999
La raja de tu falda|Estopa|1999
Tu calorro|Estopa|1999
Como Camarón|Estopa|1999
19 días y 500 noches|Joaquín Sabina|1999
La bomba|King África|2000
La playa|La Oreja de Van Gogh|2000
Fiesta pagana|Mägo de Oz|2000
Cuando nadie me ve|Alejandro Sanz|2000
Cómo hablar|Amaral|2000
Y yo sigo aquí|Paulina Rubio|2000
Sin miedo a nada|Álex Ubago|2001
Color esperanza|Diego Torres|2001
Mi música es tu voz|Operación Triunfo|2001
Yo quiero bailar|Sonia y Selena|2001
Dile que la quiero|David Civera|2001
El baile del gorila|Melody|2001
La lista de la compra|La Cabra Mecánica y María Jiménez|2001
La casa por el tejado|Fito & Fitipaldis|2001
Vino tinto|Estopa|2001
Años 80|Los Piratas|2001
Suerte|Shakira|2001
Héroe|Enrique Iglesias|2001
Ave María|David Bisbal|2002
Torero|Chayanne|2002
Aserejé|Las Ketchup|2002
Europe's Living a Celebration|Rosa|2002
Obsesión|Aventura|2002
Sin ti no soy nada|Amaral|2002
Te necesito|Amaral|2002
La vereda de la puerta de atrás|Extremoduro|2002
Corazón latino|David Bisbal|2002
Cuando tú vas|Chenoa|2002
La madre de José|El Canto del Loco|2002
A Dios le pido|Juanes|2002
Mariposa traicionera|Maná|2002
Caraluna|Bacilos|2002
Soldadito marinero|Fito & Fitipaldis|2003
Rosas|La Oreja de Van Gogh|2003
20 de enero|La Oreja de Van Gogh|2003
Insoportable|El Canto del Loco|2003
Dime|Beth|2003
Bonito|Jarabe de Palo|2003
Bulería|David Bisbal|2004
Antes muerta que sencilla|María Isabel|2004
La camisa negra|Juanes|2004
Gasolina|Daddy Yankee|2004
Rebelde|RBD|2004
Valió la pena|Marc Anthony|2004
Princesas|Pereza|2005
Zapatillas|El Canto del Loco|2005
Caminando por la vida|Melendi|2005
La tortura|Shakira y Alejandro Sanz|2005
El universo sobre mí|Amaral|2005
Días de verano|Amaral|2005
Rakata|Wisin & Yandel|2005
Por la boca vive el pez|Fito & Fitipaldis|2006
Hips Don't Lie|Shakira|2006
Muñeca de trapo|La Oreja de Van Gogh|2006
Opá, yo viazé un corrá|El Koala|2006
Amo a Laura|Los Happiness|2006
Ni una sola palabra|Paulina Rubio|2006
Me voy|Julieta Venegas|2006
Limón y sal|Julieta Venegas|2006
A la primera persona|Alejandro Sanz|2006
Labios compartidos|Maná|2006
Estrella polar|Pereza|2007
No puedo vivir sin ti|Los Ronaldos|2007
Me enamora|Juanes|2007
Peter Pan|El Canto del Loco|2008
Colgando en tus manos|Carlos Baute y Marta Sánchez|2008
Baila el Chiki-chiki|Rodolfo Chikilicuatre|2008
Copenhague|Vetusta Morla|2008
Jueves|La Oreja de Van Gogh|2008
No me doy por vencido|Luis Fonsi|2008
Lady Madrid|Pereza|2009
Loba|Shakira|2009
Abusadora|Wisin & Yandel|2009
Solamente tú|Pablo Alborán|2010
Waka Waka|Shakira|2010
Danza Kuduro|Don Omar y Lucenzo|2010
Blanco y negro|Malú|2010
Los días raros|Vetusta Morla|2011
Pan y mantequilla|Efecto Pasillo|2012
Quédate conmigo|Pastora Soler|2012
No me compares|Alejandro Sanz|2012
Limbo|Daddy Yankee|2012
Vivir mi vida|Marc Anthony|2013
Dramas y comedias|Fangoria|2013
Propuesta indecente|Romeo Santos|2013
Darte un beso|Prince Royce|2013
Bailando|Enrique Iglesias|2014
La gozadera|Gente de Zona y Marc Anthony|2015
El perdón|Nicky Jam y Enrique Iglesias|2015
Ginza|J Balvin|2015
Sofía|Álvaro Soler|2016
La bicicleta|Carlos Vives y Shakira|2016
Chantaje|Shakira y Maluma|2016
Hasta el amanecer|Nicky Jam|2016
Reggaetón lento|CNCO|2016
Me rehúso|Danny Ocean|2016
Antes de morirme|C. Tangana y Rosalía|2016
Despacito|Luis Fonsi y Daddy Yankee|2017
Súbeme la radio|Enrique Iglesias|2017
Felices los 4|Maluma|2017
Mi gente|J Balvin y Willy William|2017
Échame la culpa|Luis Fonsi y Demi Lovato|2017
Robarte un beso|Carlos Vives y Sebastián Yatra|2017
Lo malo|Aitana y Ana Guerra|2018
Malamente|Rosalía|2018
Pienso en tu mirá|Rosalía|2018
Teléfono|Aitana|2018
Calma|Pedro Capó|2018
Con altura|Rosalía y J Balvin|2019
Tusa|Karol G y Nicki Minaj|2019
La venda|Miki Núñez|2019
Con calma|Daddy Yankee y Snow|2019
Callaíta|Bad Bunny|2019
Un año|Sebastián Yatra y Reik|2019
Tú me dejaste de querer|C. Tangana|2020
Dákiti|Bad Bunny y Jhayco|2020
Demasiadas mujeres|C. Tangana|2020
Bichota|Karol G|2020
Todo de ti|Rauw Alejandro|2021
Pepas|Farruko|2021
Mon amour|Zzoilo y Aitana|2021
Ateo|C. Tangana y Nathy Peluso|2021
Tacones rojos|Sebastián Yatra|2021
La fama|Rosalía y The Weeknd|2021
Yonaguni|Bad Bunny|2021
El fin del mundo|La La Love You|2021
Despechá|Rosalía|2022
Music Sessions 52 (Quédate)|Bizarrap y Quevedo|2022
Tití me preguntó|Bad Bunny|2022
Provenza|Karol G|2022
Bizcochito|Rosalía|2022
Me porto bonito|Bad Bunny y Chencho Corleone|2022
Playa del Inglés|Quevedo y Myke Towers|2022
La bachata|Manuel Turizo|2022
Music Sessions 53|Bizarrap y Shakira|2023
Columbia|Quevedo|2023
TQG|Karol G y Shakira|2023
Gata Only|FloyyMenor y Cris MJ|2024
Si antes te hubiera conocido|Karol G|2024
DtMF|Bad Bunny|2025
`;

const NAVIDAD = `
White Christmas|Bing Crosby|1942
Santa Baby|Eartha Kitt|1953
Jingle Bell Rock|Bobby Helms|1957
Rockin' Around the Christmas Tree|Brenda Lee|1958
Ven a mi casa esta Navidad|Luis Aguilé|1969
Feliz Navidad|José Feliciano|1970
Happy Xmas (War Is Over)|John Lennon y Yoko Ono|1971
Merry Xmas Everybody|Slade|1973
Step Into Christmas|Elton John|1973
Last Christmas|Wham!|1984
Do They Know It's Christmas?|Band Aid|1984
All I Want for Christmas Is You|Mariah Carey|1994
Mistletoe|Justin Bieber|2011
Santa Tell Me|Ariana Grande|2014
Snowman|Sia|2017
`;

export const LISTAS = {
  espanol: { nombre: 'En español', texto: EN_ESPANOL },
  internacional: { nombre: 'Internacional', texto: INTERNACIONAL },
  navidad: { nombre: 'Navidad', texto: NAVIDAD },
};

const ANIO_VALIDO = /^(1[89]|20)\d\d$/;

/** Convierte un texto en canciones. Admite "|" o ";" como separador e ignora las líneas mal escritas. */
export function leerCanciones(texto) {
  return texto
    .split('\n')
    .map((linea) => linea.split(/[|;]/).map((parte) => parte.trim()))
    .filter(([titulo, artista, anio]) => titulo && artista && ANIO_VALIDO.test(anio))
    .map(([titulo, artista, anio]) => ({ titulo, artista, anio: Number(anio) }));
}

/** Años que se pueden elegir al crear una partida. */
export const PRIMER_ANIO = 1940;
export const ULTIMO_ANIO = new Date().getFullYear();

/** Junta las listas elegidas y las canciones propias. Los dos años están incluidos. */
export function reunirCanciones({ listas, cancionesPropias, desdeAnio, hastaAnio }) {
  const elegidas = Object.keys(LISTAS).filter((clave) => listas[clave]);
  return [
    ...elegidas.flatMap((clave) => leerCanciones(LISTAS[clave].texto)),
    ...leerCanciones(cancionesPropias),
  ].filter((cancion) => cancion.anio >= desdeAnio && cancion.anio <= hastaAnio);
}
