# Hand-written facts for the Australia quiz. Dates were checked against Wikipedia and government sources.

ENTITIES = [
 dict(a='NSW', n='New South Wales', kind='state', quiz=True, flag='NSW',
      nick='The Premier State · Ma State', nicks=[['The Premier State', ''], ['Ma State', 'historic']],
      cap='Sydney', since='1 Jan 1901', how='State since Federation. Australia’s oldest colony, founded 26 Jan 1788 and once covering the whole eastern half of the continent.',
      hist=[['1788', 'The First Fleet reaches Sydney Cove on 26 January. New South Wales begins as a British penal colony covering the eastern half of the continent.'],
            ['1825–1859', 'Land is split off: Van Diemen’s Land (Tasmania) in 1825, Victoria in 1851 and Queensland in 1859.'],
            ['1856', 'Responsible government: the colony gets its own elected parliament.'],
            ['1 Jan 1901', 'Becomes a state of the new Commonwealth of Australia.'],
            ['1911–1915', 'Gives up land for the national capital (the ACT, 1911) and for a seaport (Jervis Bay, 1915).']],
      plate=dict(bg='#f6cf12', fg='#111', serial='DK·42·XY', legend='NEW SOUTH WALES', fmt='Standard: black on yellow', trend='nsw')),
 dict(a='VIC', n='Victoria', kind='state', quiz=True, flag='VIC',
      nick='The Garden State · Cabbage Garden', nicks=[['The Garden State', ''], ['Cabbage Garden', 'historic']],
      cap='Melbourne', since='1 Jan 1901', how='State since Federation. Split from New South Wales on 1 Jul 1851, named for Queen Victoria.',
      hist=[['1835', 'Settlers cross Bass Strait from Van Diemen’s Land and found Melbourne on the Yarra, in the Port Phillip District of New South Wales.'],
            ['1 Jul 1851', 'Separates from New South Wales as the colony of Victoria. Gold is found the same year and the rush begins.'],
            ['1855', 'Responsible government.'],
            ['1 Jan 1901', 'Becomes a state.'],
            ['1901–1927', 'Melbourne is the temporary seat of the federal government while Canberra is built.']],
      plate=dict(bg='#fff', fg='#1b4a9c', serial='2GK·4AB', legend='VICTORIA – THE EDUCATION STATE', fmt='Standard: blue on white', trend='vic')),
 dict(a='QLD', n='Queensland', kind='state', quiz=True, flag='QLD',
      nick='The Sunshine State · Banana Land', nicks=[['The Sunshine State', ''], ['Banana Land', 'historic']],
      cap='Brisbane', since='1 Jan 1901', how='State since Federation. Split from New South Wales on 6 Jun 1859 and given its own government straight away.',
      hist=[['1824–25', 'A penal settlement is set up at Moreton Bay, first at Redcliffe and then on the Brisbane River.'],
            ['1842', 'Convict days end and free settlers are allowed in.'],
            ['6 Jun 1859', 'Separates from New South Wales as the colony of Queensland (still celebrated as Queensland Day).'],
            ['1 Jan 1901', 'Becomes a state.'],
            ['1922', 'Abolishes its upper house. It is the only state with a single-chamber parliament.']],
      plate=dict(bg='#fff', fg='#7d1d2d', serial='482·RQ7', legend='QUEENSLAND – SUNSHINE STATE', fmt='Standard: maroon on white', trend='qld')),
 dict(a='SA', n='South Australia', kind='state', quiz=True, flag='SA',
      nick='The Festival State · Crowland', nicks=[['The Festival State', ''], ['Crowland', 'historic']],
      cap='Adelaide', since='1 Jan 1901', how='State since Federation. Founded in 1836 as a planned colony of free settlers, with no convicts.',
      hist=[['28 Dec 1836', 'The Province of South Australia is proclaimed at Glenelg. Unlike most colonies it is settled by free colonists, not convicts.'],
            ['1856', 'Responsible government.'],
            ['1863', 'The Northern Territory is placed under South Australian control.'],
            ['1 Jan 1901', 'Becomes a state.'],
            ['1911', 'Hands the Northern Territory over to the Commonwealth.']],
      plate=dict(bg='#fff', fg='#111', serial='S428·DKP', legend='SOUTH AUSTRALIA', fmt='Standard: black on white', trend='sa')),
 dict(a='WA', n='Western Australia', kind='state', quiz=True, flag='WA',
      nick='The Wildflower State · Sandgroperland', nicks=[['The Wildflower State', ''], ['Sandgroperland', 'historic']],
      cap='Perth', since='1 Jan 1901', how='State since Federation. Settled in 1829 as the Swan River Colony and the biggest state by far, a third of the continent.',
      hist=[['1826', 'A small military outpost is set up at King George Sound (Albany).'],
            ['1829', 'The Swan River Colony is founded and Perth is established.'],
            ['1850–1868', 'Convicts are transported here at the colonists’ own request, to fix a labour shortage.'],
            ['1890', 'Responsible government.'],
            ['1 Jan 1901', 'Becomes a state.'],
            ['1933', 'Two out of three voters back leaving the federation in a referendum. London refuses to act on it.']],
      plate=dict(bg='#fff', fg='#1b4a9c', serial='1JEB·123', legend='WESTERN AUSTRALIA', fmt='Standard: blue on white, with a skyline and sun at the top', trend='wa')),
 dict(a='TAS', n='Tasmania', kind='state', quiz=True, flag='TAS',
      nick='Tassie · Apple Island', nicks=[['Tassie', ''], ['Apple Island', '']],
      cap='Hobart', since='1 Jan 1901', how='State since Federation. Settled in 1803 as Van Diemen’s Land and made a separate colony in 1825.',
      hist=[['1803–04', 'Britain settles Van Diemen’s Land: first at Risdon Cove, then at Hobart, which becomes Australia’s second-oldest city.'],
            ['3 Dec 1825', 'Becomes a colony in its own right, separate from New South Wales.'],
            ['1853–56', 'Convict transport ends (1853). The island is renamed Tasmania and gets responsible government (1856).'],
            ['1 Jan 1901', 'Becomes a state, and the only one that is an island.']],
      plate=dict(bg='#fff', fg='#1b4a9c', serial='N 42 KP', legend='Tasmania – Explore the possibilities.', fmt='Standard: blue on white, with a thylacine logo', trend='tas')),
 dict(a='NT', n='Northern Territory', kind='territory', quiz=True, flag='NT',
      nick='The Territory · The Top End', nicks=[['The Territory', ''], ['The Top End', 'the north']],
      cap='Darwin', since='1 Jan 1911', how='Internal territory. Run by South Australia from 1863, taken over by the Commonwealth on 1 Jan 1911 and self-governing since 1 Jul 1978.',
      hist=[['1824–1869', 'Several British outposts on the north coast fail. Palmerston (now Darwin) is founded in 1869.'],
            ['1863', 'Placed under the control of South Australia.'],
            ['1 Jan 1911', 'Transferred to the Commonwealth and run from Canberra as a federal territory.'],
            ['1942', 'Darwin is bombed by Japan on 19 February, the largest attack ever on Australia.'],
            ['1 Jul 1978', 'Self-government. It has its own parliament and chief minister but is still a territory, not a state.']],
      plate=dict(bg='#fff', fg='#c4601a', serial='CG·72·AA', legend='N.T OUTBACK AUSTRALIA', fmt='Standard: ochre on white', trend='nt')),
 dict(a='ACT', n='Australian Capital Territory', kind='territory', quiz=True, flag='ACT',
      nick='The Bush Capital · The Nation’s Capital', nicks=[['The Bush Capital', ''], ['The Nation’s Capital', '']],
      cap='Canberra', cap_note='national capital', since='1 Jan 1911', how='Internal territory, cut out of New South Wales for the national capital. Transferred on 1 Jan 1911, self-governing since 11 May 1989.',
      hist=[['1908', 'Parliament picks the Yass–Canberra district for the new national capital.'],
            ['1 Jan 1911', 'The land passes from New South Wales to the Commonwealth as the Federal Capital Territory.'],
            ['12 Mar 1913', 'Canberra is officially named. The design is by Walter Burley Griffin and Marion Mahony Griffin.'],
            ['9 May 1927', 'Parliament moves from Melbourne to Canberra.'],
            ['1938', 'Renamed the Australian Capital Territory.'],
            ['11 May 1989', 'Self-government, with its own assembly and chief minister.']],
      plate=dict(bg='#fff', fg='#1b4a9c', serial='YFK·21B', legend='CANBERRA – THE NATION’S CAPITAL', fmt='Standard: blue on white', trend='act')),
 dict(a='JBT', n='Jervis Bay Territory', kind='territory', quiz=False, flag=None,
      nick='Seaport of the capital', nicks=[['Seaport of the capital', '']],
      cap='Jervis Bay Village', since='1915', how='Internal territory on the New South Wales coast. Taken over in 1915 to give Canberra a seaport. Run by the federal government, with no self-government.',
      hist=[['1915', 'The Commonwealth takes the Jervis Bay area from New South Wales so the capital will have its own port. The Royal Australian Naval College opens here the same year.'],
            ['1915–1989', 'Governed together with the ACT.'],
            ['11 May 1989', 'Becomes a separate territory when the ACT gets self-government. It is still run directly by the federal government.']],
      plate=dict(bg='#fff', fg='#1b4a9c', serial='YJJ·00B', legend='JERVIS BAY TERRITORY', fmt='Standard: blue on white', trend='jbt')),
 dict(a='NF', n='Norfolk Island', kind='external', quiz=True, flag='NF',
      nick='External territory', nicks=[['Pitcairners’ island', '']], cap='Kingston', since='1 Jul 1914',
      how='External territory in the Pacific, about 1,400 km east of the Australian coast. Australian since 1 Jul 1914.',
      hist=[['1788', 'Settled from the First Fleet colony, only weeks after Sydney itself.'],
            ['1825–1855', 'Used as a harsh convict prison.'],
            ['1856', 'The descendants of the Bounty mutineers move here from Pitcairn Island. Many islanders are still descended from them.'],
            ['1 Jul 1914', 'Becomes a territory of the Commonwealth.'],
            ['1979–2015', 'Self-government. It was ended on 1 Jul 2015 and the island is now run by a regional council under New South Wales law.']],
      plate=dict(bg='#f6cf12', fg='#111', serial='C-123', legend='', fmt='Black on yellow, short Australian-style plate', trend='nf')),
 dict(a='CX', n='Christmas Island', kind='external', quiz=True, flag='CX',
      nick='External territory', nicks=[['Island of the red crabs', '']], cap='Flying Fish Cove', since='1 Oct 1958',
      how='External territory in the Indian Ocean, south of Java. Became Australian on 1 Oct 1958.',
      hist=[['25 Dec 1643', 'Named by Captain William Mynors of the East India Company, on Christmas Day.'],
            ['1888', 'Annexed by Britain. Phosphate mining begins in 1897.'],
            ['1 Oct 1958', 'Britain transfers the island to Australia.'],
            ['Each year', 'Millions of red crabs migrate from the forest to the sea to breed.']],
      plate=dict(bg='#fff', fg='#111', serial='CI·1234', legend='', fmt='Australian-standard size', trend='cx', approx=True)),
 dict(a='CC', n='Cocos (Keeling) Islands', kind='external', quiz=True, flag='CC',
      nick='External territory', nicks=[['Cocos Islands', '']], cap='West Island', since='23 Nov 1955',
      how='External territory in the Indian Ocean, two coral atolls. Became Australian on 23 Nov 1955.',
      hist=[['1609', 'Sighted by Captain William Keeling of the East India Company.'],
            ['1857', 'Annexed by Britain. The Clunies-Ross family ran the islands almost like a private kingdom.'],
            ['23 Nov 1955', 'Britain transfers the islands to Australia.'],
            ['1984', 'Islanders vote to become fully part of Australia.']],
      plate=dict(bg='#fff', fg='#111', serial='CC·123', legend='', fmt='Australian-standard size', trend='cc', approx=True)),
]

# ---- cities (target list for the City game) -------------------------------------------------------
CITIES = [
 dict(n='Adelaide', st='SA', kind='state', lon=138.6007, lat=-34.9285, note='Planned city laid out in 1837 by Colonel William Light, in the free colony founded in 1836.'),
 dict(n='Alice Springs', st='NT', kind='town', lon=133.8807, lat=-23.6980, note='Began as a telegraph station in 1871. The heart of the Red Centre, roughly 450 km by road from Uluru.'),
 dict(n='Brisbane', st='QLD', kind='state', lon=153.0251, lat=-27.4698, note='Started as a penal settlement in 1824–25. Capital of Queensland since it split from New South Wales in 1859.'),
 dict(n='Cairns', st='QLD', kind='town', lon=145.7781, lat=-16.9186, note='Founded in 1876 as a port for the goldfields. Gateway to the Great Barrier Reef.'),
 dict(n='Canberra', st='ACT', kind='national', lon=149.1300, lat=-35.2809, note='The national capital. Planned city, named on 12 Mar 1913. Parliament moved here in 1927.'),
 dict(n='Darwin', st='NT', kind='state', lon=130.8456, lat=-12.4634, note='Founded in 1869 as Palmerston and renamed Darwin in 1911. Capital of the Northern Territory.'),
 dict(n='Hobart', st='TAS', kind='state', lon=147.3272, lat=-42.8821, note='Founded in 1804, the second-oldest city in Australia, at the foot of kunanyi / Mount Wellington.'),
 dict(n='Kalgoorlie-Boulder', st='WA', kind='town', lon=121.4658, lat=-30.7489, note='A gold-rush city born in 1893, beside the huge Super Pit mine.'),
 dict(n='Melbourne', st='VIC', kind='state', lon=144.9631, lat=-37.8136, note='Founded in 1835. Capital of Victoria and the seat of federal government from 1901 to 1927.'),
 dict(n='Newcastle', st='NSW', kind='town', lon=151.7817, lat=-32.9283, note='Coal settlement since 1801, a port that is one of the biggest coal exporters in the world.'),
 dict(n='Perth', st='WA', kind='state', lon=115.8605, lat=-31.9505, note='Founded in 1829 on the Swan River. One of the most isolated major cities on Earth.'),
 dict(n='Port Hedland', st='WA', kind='town', lon=118.6011, lat=-20.3106, note='Iron-ore port in the Pilbara, one of the world’s largest bulk export ports.'),
 dict(n='Sydney', st='NSW', kind='state', lon=151.2093, lat=-33.8688, note='Founded in 1788, the first and largest city in Australia. Home of the Opera House and the Harbour Bridge.'),
 dict(n='Townsville', st='QLD', kind='town', lon=146.8169, lat=-19.2590, note='Founded in 1864 by Robert Towns and John Melton Black. Magnetic Island sits just offshore.'),
]


# ---- additions ---------------------------------------------------------------------------------------
# Extra nicknames: what residents are called. Shown on the card and used as clues in the Nickname quiz.
PEOPLE = {'QLD': 'Banana Benders', 'SA': 'Crow Eaters', 'WA': 'Sandgropers', 'TAS': 'Taswegians'}
for e in ENTITIES:
    if e['a'] in PEOPLE:
        e['nicks'].append([PEOPLE[e['a']], 'people'])
        e['nick'] += ' · ' + PEOPLE[e['a']]

# Population: ABS estimated resident population at 30 Jun 2025 (rounded to the nearest thousand by the source) for states;
# 2021 census for the small territories.
POP = {
 'NSW': (8594000, '30 Jun 2025'), 'VIC': (7074000, '30 Jun 2025'), 'QLD': (5670000, '30 Jun 2025'), 'SA': (1902000, '30 Jun 2025'),
 'WA': (3044000, '30 Jun 2025'), 'TAS': (576000, '30 Jun 2025'), 'NT': (264000, '30 Jun 2025'), 'ACT': (485000, '30 Jun 2025'),
 'JBT': (None, 'A few hundred people'), 'NF': (2188, '2021 census'), 'CX': (1692, '2021 census'), 'CC': (593, '2021 census'),
}
for e in ENTITIES:
    if e['a'] in POP:
        e['pop'], e['popnote'] = POP[e['a']]

ENTITIES += [
 dict(a='LHI', n='Lord Howe Island', kind='external', quiz=False, flag=None, kindname='Part of New South Wales', sincelabel='Settled since',
      nick='World Heritage island', nicks=[['World Heritage island', '']], cap='', since='1834',
      how='A volcanic island group about 600 km north-east of Sydney. It is part of New South Wales, not a territory, and has no flag of its own. Only 400 visitors are allowed at a time.',
      hist=[['17 Feb 1788', 'Sighted by Lieutenant Henry Lidgbird Ball on the way to Norfolk Island.'],
            ['1834', 'The first permanent settlers arrive.'],
            ['1982', 'The island group is listed as a World Heritage Site for its unique wildlife and scenery.']],
      pop=382, popnote='2021 census', plate=None),
 dict(a='HIMI', n='Heard Island and McDonald Islands', kind='external', quiz=False, flag=None, sincelabel='Australian since',
      nick='Glaciated volcanoes', nicks=[['Glaciated volcanoes', '']], cap='', since='1947',
      how='External territory in the Southern Ocean, about 4,000 km south-west of Perth. Uninhabited. It has an active volcano, Big Ben, whose summit Mawson Peak is the highest point in Australian territory. It uses the Australian national flag.',
      hist=[['1853–54', 'Heard Island is sighted by Captain John Heard in 1853 and the McDonald Islands by Captain William McDonald in 1854.'],
            ['1947', 'Britain transfers the islands to Australia, and a research station opens on Heard Island.'],
            ['1997', 'Listed as a World Heritage Site.']],
      pop=0, popnote='Uninhabited', plate=None),
 dict(a='ACI', n='Ashmore and Cartier Islands', kind='external', quiz=False, flag=None, sincelabel='Australian since',
      nick='Reef islands', nicks=[['Reef islands', '']], cap='', since='1934',
      how='Tiny uninhabited reef islands in the Timor Sea, off the north-west coast. A marine reserve and a base for border patrols. It uses the Australian national flag.',
      hist=[['1811', 'Ashmore Reef is named after Captain Samuel Ashmore.'],
            ['1934', 'Britain hands the islands to Australia.']],
      pop=0, popnote='Uninhabited', plate=None),
 dict(a='CSI', n='Coral Sea Islands', kind='external', quiz=False, flag=None, sincelabel='Australian since',
      nick='Reefs and cays', nicks=[['Reefs and cays', '']], cap='', since='1969',
      how='Scattered reefs and cays across a large stretch of the Coral Sea, off Queensland. Willis Island has a weather station. It uses the Australian national flag.',
      hist=[['1921', 'A weather station is set up on Willis Island.'],
            ['1969', 'The Coral Sea Islands Territory is created.']],
      pop=0, popnote='No permanent residents', plate=None),
 dict(a='AAT', n='Australian Antarctic Territory', kind='external', quiz=False, flag=None, sincelabel='Australian since',
      nick='The Ice', nicks=[['The Ice', '']], cap='', since='1933',
      how='About 42% of Antarctica, nearly 5.9 million square kilometres. Britain handed it to Australia in 1933 (in force 1936). Under the Antarctic Treaty, claims are on hold. It uses the Australian national flag.',
      hist=[['1933', 'Britain puts the territory under Australian authority.'],
            ['1954', 'Mawson, the first Australian station on the continent, opens.'],
            ['1959', 'The Antarctic Treaty is signed. Claims are frozen and only peaceful research is allowed.']],
      pop=0, popnote='No permanent residents, only researchers at three year-round stations', plate=None),
]

# City populations: ABS Significant Urban Areas, 2024 preliminary estimates as reported by id.com.au (rounded in the app).
CPOP = {'Sydney': (5143256, 'urban area, 2024'), 'Melbourne': (5245182, 'urban area, 2024'), 'Brisbane': (2693649, 'urban area, 2024'),
 'Perth': (2363562, 'urban area, 2024'), 'Adelaide': (1449366, 'urban area, 2024'), 'Gold Coast': (750997, 'urban area with Tweed Heads, 2024'),
 'Newcastle': (534033, 'urban area with Maitland, 2024'), 'Canberra': (510641, 'urban area with Queanbeyan, 2024'),
 'Sunshine Coast': (417982, 'urban area, 2024'), 'Wollongong': (318258, 'urban area, 2024'), 'Hobart': (233592, 'urban area, 2024'),
 'Townsville': (189356, 'urban area, 2024'), 'Cairns': (163214, 'urban area, 2024'), 'Darwin': (138567, 'urban area, 2024'),
 'Kalgoorlie-Boulder': (30719, 'urban area, 2024'), 'Alice Springs': (30875, 'urban area, 2025'),
 'Port Hedland': (17743, 'town, 2025'), 'Maitland': (98163, 'council area, 2024')}
CITIES += [
 dict(n='Gold Coast', st='QLD', kind='town', lon=153.4300, lat=-28.0167, note='A surf-beach city south of Brisbane. Its urban area runs across the New South Wales border to Tweed Heads. The sixth-largest city in Australia.'),
 dict(n='Sunshine Coast', st='QLD', kind='town', lon=153.0990, lat=-26.6500, note='A coastal region north of Brisbane around Maroochydore, Caloundra and Noosa.'),
 dict(n='Maitland', st='NSW', kind='town', lon=151.5530, lat=-32.7320, note='A Hunter Valley city on the Hunter River, one of the oldest inland towns in New South Wales and close to Newcastle.'),
 dict(n='Wollongong', st='NSW', kind='town', lon=150.8931, lat=-34.4278, note='A steel and port city on the Illawarra coast south of Sydney, the third-largest city in New South Wales.'),
]
# Official city flags that could be sourced openly (see README). Others are shown without a flag.
CFLAG = {'Melbourne': 'Melbourne.webp', 'Brisbane': 'Brisbane.webp', 'Adelaide': 'Adelaide.webp', 'Perth': 'Perth.webp', 'Sydney': 'Sydney.webp', 'Cairns': 'Cairns.webp', 'Canberra': 'Canberra.svg', 'Hobart': 'Hobart.webp'}
for c in CITIES:
    c['pop'], c['popnote'] = CPOP[c['n']]
    if c['n'] in CFLAG:
        c['flag'] = CFLAG[c['n']]
CITIES.sort(key=lambda c: c['n'])
EXTRA_TERRITORIES = []
