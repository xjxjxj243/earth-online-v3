'use strict';
/* 参考文献。u 为链接；scholar.google 链接仅作检索入口。
   凡是未能确认稳定 DOI 的条目，一律使用检索入口，避免给出可能错误的永久链接。 */
window.EO.refs = {
  /* —— 通用与实验 —— */
  ver: { t: 'Verhulst, P. F. (1838). Notice sur la loi que la population suit dans son accroissement.', u: 'https://scholar.google.com/scholar?q=Verhulst+1838+Notice+sur+la+loi+que+la+population+suit' },
  cal: { t: 'Calhoun, J. B. (1973). Death Squared: The Explosive Growth and Demise of a Mouse Population.', u: 'https://doi.org/10.1177/00359157730661P202' },
  now: { t: 'Nowak, M. A. (2006). Five Rules for the Evolution of Cooperation. Science 314, 1560–1563.', u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3279745/' },
  lv: { t: 'Quantitative Ecology, 16.8: Lotka–Volterra formulation（教材）', u: 'https://bio.libretexts.org/Bookshelves/Ecology/Book%3A_Quantitative_Ecology_-_A_New_Unified_Approach_%28Lehman_Loberg_and_Clark%29/16%3A_Competition/16.08%3A_Lotka-Volterra_formulation' },
  hol: { t: 'Holling, C. S. (1973). Resilience and Stability of Ecological Systems.', u: 'https://doi.org/10.1146/annurev.es.04.110173.000245' },
  lin: { t: 'Lindeman, R. L. (1942). The Trophic-Dynamic Aspect of Ecology.', u: 'https://doi.org/10.2307/1930126' },
  van: { t: 'Van Valen, L. (1973). A New Evolutionary Law. Evolutionary Theory 1, 1–30.', u: 'https://scholar.google.com/scholar?q=Van+Valen+1973+A+New+Evolutionary+Law' },
  naess: { t: 'Næss, A. (1973). The shallow and the deep, long-range ecology movement.', u: 'https://doi.org/10.1080/00201747308601682' },
  niche: { t: 'Odling-Smee, Laland & Feldman (2003). Niche Construction: The Neglected Process in Evolution.', u: 'https://scholar.google.com/scholar?q=Odling-Smee+Laland+Feldman+2003+Niche+Construction' },
  gause: { t: 'Gause, G. F. (1934). The Struggle for Existence.', u: 'https://scholar.google.com/scholar?q=Gause+1934+The+Struggle+for+Existence' },

  /* —— 人类服 —— */
  winterhalder: { t: 'Winterhalder, B. & Smith, E. A. (2000). Analyzing adaptive strategies: human behavioral ecology at twenty-five. Evolutionary Anthropology 9, 51–72.', u: 'https://scholar.google.com/scholar?q=Winterhalder+Smith+2000+Analyzing+adaptive+strategies+human+behavioral+ecology' },
  trivers1971: { t: 'Trivers, R. L. (1971). The evolution of reciprocal altruism. Quarterly Review of Biology 46, 35–57.', u: 'https://scholar.google.com/scholar?q=Trivers+1971+The+evolution+of+reciprocal+altruism' },
  trivers1972: { t: 'Trivers, R. L. (1972). Parental Investment and Sexual Selection.', u: 'https://scholar.google.com/scholar?q=Trivers+1972+Parental+Investment+and+Sexual+Selection' },
  hardin: { t: 'Hardin, G. (1968). The Tragedy of the Commons. Science 162, 1243–1248.', u: 'https://doi.org/10.1126/science.162.3859.1243' },
  ostrom: { t: 'Ostrom, E. (1990). Governing the Commons: The Evolution of Institutions for Collective Action.', u: 'https://scholar.google.com/scholar?q=Ostrom+1990+Governing+the+Commons' },
  bron: { t: 'Bronfenbrenner, U. (1979). The Ecology of Human Development.', u: 'https://www.hup.harvard.edu/books/9780674224575' },
  bron2: { t: 'Bronfenbrenner, U. & Morris, P. A. (2006). The Bioecological Model of Human Development.', u: 'https://doi.org/10.1002/9780470147658.chpsy0114' },

  /* —— 猫猫服 —— */
  cat: { t: 'Crowell-Davis, S. L. et al. (2004). Social organization in the cat: a modern understanding. Journal of Feline Medicine and Surgery 6, 19–28.', u: 'https://doi.org/10.1016/j.jfms.2003.09.013' },
  catdom: { t: 'Driscoll, C. A. et al. (2009). The Near Eastern origin of cat domestication. PNAS 106, 9971–9975.', u: 'https://scholar.google.com/scholar?q=Driscoll+2009+Near+Eastern+origin+of+cat+domestication' },
  catpred: { t: 'Loss, S. R., Will, T. & Marra, P. P. (2013). The impact of free-ranging domestic cats on wildlife of the United States. Nature Communications 4, 1396.', u: 'https://scholar.google.com/scholar?q=Loss+Will+Marra+2013+impact+of+free-ranging+domestic+cats' },
  foraging: { t: 'MacArthur, R. H. & Pianka, E. R. (1966). On optimal use of a patchy environment. American Naturalist 100, 603–609.', u: 'https://scholar.google.com/scholar?q=MacArthur+Pianka+1966+On+optimal+use+of+a+patchy+environment' },
  frag: { t: 'Fahrig, L. (2003). Effects of habitat fragmentation on biodiversity. Annual Review of Ecology, Evolution and Systematics 34, 487–515.', u: 'https://scholar.google.com/scholar?q=Fahrig+2003+Effects+of+habitat+fragmentation+on+biodiversity' },

  /* —— 蚂蚁服 —— */
  ant: { t: 'Gordon, D. M. (2010). Ant Encounters: Interaction Networks and Colony Behavior.', u: 'https://scholar.google.com/scholar?q=Deborah+Gordon+Ant+Encounters+2010' },
  antfarm: { t: 'Schultz, T. R. & Brady, S. G. (2008). Major evolutionary transitions in ant agriculture. PNAS 105, 5435–5440.', u: 'https://scholar.google.com/scholar?q=Schultz+Brady+2008+Major+evolutionary+transitions+in+ant+agriculture' },
  antdew: { t: 'Stadler, B. & Dixon, A. F. G. (2005). Ecology and evolution of aphid-ant interactions. Annual Review of Ecology, Evolution and Systematics 36, 345–372.', u: 'https://scholar.google.com/scholar?q=Stadler+Dixon+2005+Ecology+and+evolution+of+aphid-ant+interactions' },
  socialimm: { t: 'Cremer, S., Armitage, S. A. O. & Schmid-Hempel, P. (2007). Social immunity. Current Biology 17, R693–R702.', u: 'https://scholar.google.com/scholar?q=Cremer+Armitage+Schmid-Hempel+2007+Social+immunity' },

  /* —— 植物服 —— */
  plant: { t: 'Gilroy, S. et al. (2016). ROS, Calcium, and Electric Signals: Key Mediators of Rapid Systemic Signaling in Plants. Plant Physiology 171, 1606–1615.', u: 'https://doi.org/10.1104/pp.16.00434' },
  shade: { t: 'Ballaré, C. L. & Pierik, R. (2017). The shade-avoidance syndrome: multiple signals and ecological consequences. Plant, Cell & Environment 40, 2530–2543.', u: 'https://doi.org/10.1111/pce.12914' },
  ballare1990: { t: 'Ballaré, C. L. et al. (1990). Far-red radiation reflected from adjacent leaves: an early signal of competition in plant canopies. PNAS 87, 7783–7786.', u: 'https://scholar.google.com/scholar?q=Ballare+1990+Far-red+radiation+reflected+from+adjacent+leaves' },
  grime1977: { t: 'Grime, J. P. (1977). Plant Strategies and Vegetation Processes: A Primary Source of Ecology.', u: 'https://scholar.google.com/scholar?q=Grime+1977+Plant+Strategies+and+Vegetation+Processes' },
  pierce2017: { t: 'Pierce, S. et al. (2017). A global method for calculating plant CSR ecological strategies applied across biomes. PLoS ONE 12, e0169477.', u: 'https://scholar.google.com/scholar?q=Pierce+2017+global+method+calculating+plant+CSR+ecological+strategies' },
  bethedge: { t: 'Philippi, T. & Seger, J. (1989). Hedging one’s evolutionary bets, revisited. Trends in Ecology & Evolution 4, 41–44.', u: 'https://scholar.google.com/scholar?q=Philippi+Seger+1989+Hedging+one%27s+evolutionary+bets+revisited' },
  resorption: { t: 'Aerts, R. (1996). Nutrient resorption from senescing leaves of perennials: are there general patterns? Oikos 75, 293–299.', u: 'https://scholar.google.com/scholar?q=Aerts+1996+Nutrient+resorption+from+senescing+leaves+of+perennials' },
  mycorrhiza: { t: 'Smith, S. E. & Read, D. J. (2008). Mycorrhizal Symbiosis (3rd ed.).', u: 'https://scholar.google.com/scholar?q=Smith+Read+2008+Mycorrhizal+Symbiosis' },
  lifehistory: { t: 'Roff, D. A. (1992). The Evolution of Life Histories: Theory and Analysis.', u: 'https://scholar.google.com/scholar?q=Roff+1992+The+Evolution+of+Life+Histories' }
};
