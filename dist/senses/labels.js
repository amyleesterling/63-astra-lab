// Each route follows one example through a branching system.
window.labels = {
  sight: {
    cell: 'Rod photoreceptor',
    place: 'Retina of the right eye',
    physics: 'Light · photons',
    mechanism: 'A rod whispers in the dark, steadily releasing a messenger called glutamate. A photon absorbed by rhodopsin starts a chain of reactions that closes tiny channels. The rod becomes more negative and releases less glutamate. A cell listening to that hush grows more active.',
    parts: [
      ['Outer segment', 'A stack of membrane discs holds rhodopsin. Absorbing light lowers the level of a molecule called cGMP, so channels in the outer membrane close.'],
      ['Inner segment', 'Mitochondria supply energy for the rod’s work, including pumping ions back across its membrane.'],
      ['Synaptic terminal', 'A tiny ribbon holds packets of glutamate near the release site. Light reduces calcium entry here, so fewer packets open.']
    ],
    route: [
      ['Rod', 'A dim flash reduces glutamate release from a rod on the temple side of your right retina.'],
      ['Rod bipolar cell', 'As glutamate falls, channels open in this cell and its voltage rises.'],
      ['AII amacrine cell', 'This small relay shares current through electrical connections with ON cone bipolar cells, which excite ganglion cells.'],
      ['ON cone bipolar cell', 'Current enters its terminal through a gap junction. It releases glutamate onto an ON ganglion cell.'],
      ['Retinal ganglion cell', 'Its spikes travel along the optic nerve and stay on the right at the optic chiasm for this part of the retina.'],
      ['Lateral geniculate nucleus', 'This relay in the thalamus preserves a map of where the flash fell.'],
      ['Visual cortex', 'In the right occipital lobe, cells in primary visual cortex combine inputs from the left half of your visual world.']
    ],
    refs: [
      ['Webvision · How rods respond to light','https://www.ncbi.nlm.nih.gov/books/NBK52768/?report=reader'],
      ['Webvision · The rod circuit','https://www.ncbi.nlm.nih.gov/books/NBK11555/'],
      ['Neuroscience · Central visual pathways','https://www.ncbi.nlm.nih.gov/books/NBK11034/'],
      ['StatPearls · The optic tract','https://www.ncbi.nlm.nih.gov/sites/books/NBK549840/?report=printable']
    ]
  },
  hearing: {
    cell: 'Inner hair cell',
    place: 'Cochlea of the right ear',
    physics: 'Sound · pressure waves',
    mechanism: 'A piano note sends a wave along a membrane that spirals through your inner ear. High notes peak near the base, low notes farther toward the tip. Fluid motion bends a tiny staircase of bristles. A bend toward the tallest row opens channels, letting potassium flow in and raising the cell’s voltage.',
    parts: [
      ['Stereocilia', 'Fine links join neighboring bristles. Pulling the links taut increases the chance that a channel opens.'],
      ['Cell body', 'An inner hair cell follows the vibration with changes in voltage. Its location along the cochlea helps determine which frequencies move it most.'],
      ['Ribbon synapse', 'Calcium enters beside a ribbon lined with packets of glutamate. Glutamate crosses a tiny gap and opens AMPA receptors on the ending of a type I spiral ganglion neuron.']
    ],
    route: [
      ['Inner hair cell', 'Movement of the hair bundle changes how much glutamate reaches the auditory nerve.'],
      ['Spiral ganglion', 'The lavender ending belongs to a type I neuron. Its cell body sits in the spiral ganglion. Spikes travel along the cochlear nerve to the cochlear nuclei.'],
      ['Cochlear nuclei', 'The right brainstem splits the signal among several paths, including one crossing to the left.'],
      ['Inferior colliculus', 'This midbrain hub brings together clues about timing and frequency from both ears.'],
      ['Medial geniculate body', 'This auditory relay in the thalamus sends a pattern of activity to the temporal lobe.'],
      ['Auditory cortex', 'In primary auditory cortex, neighboring patches often respond best to neighboring frequencies.']
    ],
    refs: [
      ['Neuroscience · How hair cells turn motion into voltage','https://www.ncbi.nlm.nih.gov/books/NBK10867/'],
      ['Encoding sound in the cochlea · Ribbon synapses','https://pmc.ncbi.nlm.nih.gov/articles/PMC8127127/'],
      ['Neuroscience · Brainstem pathways','https://www.ncbi.nlm.nih.gov/books/NBK10945/'],
      ['StatPearls · Auditory pathway','https://www.ncbi.nlm.nih.gov/sites/books/NBK532311/']
    ]
  },
  touch: {
    cell: 'Pacinian corpuscle',
    place: 'Deep in the right fingertip',
    physics: 'Mechanical vibration',
    mechanism: 'Run a fingertip over a fine weave. Tiny ripples travel through your skin to a nerve ending wrapped in layers like an onion. Deformation opens channels in the ending. This receptor falls quiet quickly under steady pressure, but a vibration keeps giving it fresh changes to report.',
    parts: [
      ['Outer lamellae', 'These concentric sheets of flattened cells enclose a much smaller sensory core.'],
      ['Inner core', 'Thin folds of support cells called Schwann cells lie close against the nerve ending.'],
      ['Nerve ending', 'The center is the tip of a single sensory nerve fiber. Rapid deformation here can produce enough current to trigger spikes nearby.']
    ],
    route: [
      ['Pacinian corpuscle', 'Each vibration can excite the nerve ending inside the capsule.'],
      ['Dorsal root ganglion', 'The neuron’s cell body sits beside the neck vertebrae as its signal enters the spinal cord and climbs on the right.'],
      ['Cuneate nucleus', 'In the medulla, a second neuron takes over and sends its axon across the midline.'],
      ['Thalamus', 'On the left, the ventral posterolateral nucleus relays signals from the right hand.'],
      ['Touch cortex', 'In the left primary somatosensory cortex, a generous stretch of tissue represents your fingertips.']
    ],
    refs: [
      ['Neuroscience · Tactile receptors','https://www.ncbi.nlm.nih.gov/books/NBK10895/'],
      ['The lamellar cells of touch receptors','https://pmc.ncbi.nlm.nih.gov/articles/PMC8959428/'],
      ['Velocity sensitivity in the Pacinian nerve ending','https://pubmed.ncbi.nlm.nih.gov/41775685/'],
      ['Neuroscience · The dorsal column pathway','https://www.ncbi.nlm.nih.gov/books/NBK11142/']
    ]
  },
  smell: {
    cell: 'Olfactory sensory neuron',
    place: 'Roof of the nasal cavity',
    physics: 'Airborne molecules',
    mechanism: 'Peel an orange and some of its molecules take flight. In your nose, they dissolve in mucus and bind to receptors on delicate cilia. A messenger called cyclic AMP opens channels. Enough current sparks a nerve impulse in the very cell that first met the scent.',
    parts: [
      ['Cilia', 'These fine extensions spread through the mucus. Different receptor proteins recognize different, overlapping sets of molecules.'],
      ['Cell body', 'This neuron lives in the lining of the nose. A narrow stalk connects its cell body to the cilia above.'],
      ['Axon', 'This slender fiber joins a bundle that passes through one of many tiny holes in the skull.']
    ],
    route: [
      ['Sensory neuron', 'A molecule binds a receptor on a cilium and changes the neuron’s voltage.'],
      ['Olfactory nerve', 'Bundles of axons pass through a perforated shelf of bone called the cribriform plate.'],
      ['Glomerulus', 'In a tiny tangle inside the olfactory bulb, many sensory fibers converge on the branches of other neurons.'],
      ['Mitral and tufted cells', 'These output neurons carry patterns from the bulb along the olfactory tract.'],
      ['Piriform cortex', 'Here, signals from many glomeruli can come together as a pattern associated with orange peel.']
    ],
    refs: [
      ['Neuroscience · Olfactory transduction','https://www.ncbi.nlm.nih.gov/books/NBK11039/'],
      ['The human olfactory bulb','https://pmc.ncbi.nlm.nih.gov/articles/PMC6269828/'],
      ['What does the human olfactory system do?','https://pmc.ncbi.nlm.nih.gov/articles/PMC12931680/']
    ]
  },
  taste: {
    cell: 'Sweet taste cell · Type II',
    place: 'Taste bud near the tongue tip',
    physics: 'Dissolved molecules',
    mechanism: 'A sugar molecule dissolves in saliva and docks with a pair of proteins called T1R2 and T1R3. A chemical cascade releases calcium from stores inside the cell. That opens other channels and helps trigger a spike. The cell then releases ATP, a molecule your nerves can read as a message.',
    parts: [
      ['Microvilli', 'Tiny projections at the taste pore bring receptor proteins into contact with dissolved molecules.'],
      ['Cell body', 'Released calcium opens TRPM5 channels. Positive ions enter and the voltage rises.'],
      ['ATP channels', 'At the cell’s side and base, CALHM1 and CALHM3 proteins form channels through which ATP can reach a nerve ending.']
    ],
    route: [
      ['Sweet taste cell', 'ATP released from the taste bud activates a nearby sensory fiber.'],
      ['Chorda tympani', 'This branch of the facial nerve carries signals from the front of the tongue through the geniculate ganglion.'],
      ['Solitary nucleus', 'Neurons in the upper part of this brainstem nucleus receive taste signals from several cranial nerves.'],
      ['Thalamus', 'A small part of the ventral posteromedial nucleus relays taste information to the cortex.'],
      ['Taste cortex', 'The anterior insula and nearby frontal operculum help turn this pattern of activity into a perception of sweetness.']
    ],
    refs: [
      ['Human receptors for sweet and umami taste','https://pmc.ncbi.nlm.nih.gov/articles/PMC123709/'],
      ['Taste buds · Cells, signals and synapses','https://pmc.ncbi.nlm.nih.gov/articles/PMC5958546/'],
      ['The role of ATP in taste signaling','https://pmc.ncbi.nlm.nih.gov/articles/PMC10078839/'],
      ['StatPearls · Neural taste pathway','https://www.ncbi.nlm.nih.gov/books/NBK545236/?report=printable']
    ]
  },
  balance: {
    cell: 'Vestibular hair cell',
    place: 'Right horizontal semicircular canal',
    physics: 'Head rotation · fluid inertia',
    mechanism: 'Start turning your head to the right. Fluid in the inner ear lags behind and pushes on a soft partition called the cupula. As the cupula bends, it tilts hair bundles. The right horizontal canal sends more spikes and the left sends fewer. Your eyes can already be turning the other way.',
    parts: [
      ['Hair bundle', 'Bending toward the tall kinocilium opens more channels. Bending away closes them.'],
      ['Cell body', 'The cell’s voltage rises or falls with the bend. During a long, steady spin the cupula eases back toward its resting position.'],
      ['Synaptic base', 'A rise in voltage can increase transmitter release onto a vestibular nerve ending. The nerve already fires at rest, so its rate can rise or fall.']
    ],
    route: [
      ['Canal hair cell', 'A rightward head turn starts by exciting hair cells in the right horizontal canal.'],
      ['Vestibular nerve', 'Sensory fibers carry the increase in firing to the right side of the brainstem.'],
      ['Vestibular nuclei', 'One branch of this reflex crosses the brainstem to an eye movement center on the left.'],
      ['Abducens nucleus', 'Left motor neurons send a command down the sixth cranial nerve.'],
      ['Left lateral rectus', 'This muscle pulls the left eye outward as a partner pathway moves the right eye leftward too, helping hold your gaze on a target.']
    ],
    refs: [
      ['Neuroscience · Vestibular hair cells','https://www.ncbi.nlm.nih.gov/books/NBK11037/'],
      ['Semicircular canal biomechanics','https://pmc.ncbi.nlm.nih.gov/articles/PMC6520623/'],
      ['Neuroscience · The reflex that steadies your gaze','https://www.ncbi.nlm.nih.gov/books/NBK10987/']
    ]
  },
  position: {
    cell: 'Muscle spindle · Ia ending',
    place: 'Inside the right biceps',
    physics: 'Muscle length and stretch speed',
    mechanism: 'Close your eyes and slowly straighten your elbow. As your biceps lengthens, tiny fibers inside each muscle spindle stretch too. The pull opens force-sensitive channels, including PIEZO2, in a sensory ending. Its firing reflects both the stretch and how quickly it happened.',
    parts: [
      ['Capsule', 'This slender sheath encloses a bundle of special muscle fibers aligned with the surrounding muscle.'],
      ['Intrafusal fibers', 'Their middle sections stretch. Tiny contractions near the ends help keep the sensor responsive when the whole muscle shortens.'],
      ['Primary ending', 'A fast sensory fiber called group Ia branches around the middle of the fibers. In people its coils are irregular and dotted with swellings.']
    ],
    route: [
      ['Muscle spindle', 'Stretch changes the rate of impulses in the primary sensory fiber.'],
      ['Dorsal root ganglion', 'The cell body sits just outside the spinal cord, and a branch inside the cord can trigger a stretch reflex.'],
      ['Cuneate region', 'One ascending pathway reaches the medulla, where relay neurons send signals across to the left.'],
      ['Thalamus', 'A relay in the ventral posterior thalamus carries information about the right arm toward the cortex.'],
      ['Somatosensory cortex', 'Signals from many muscles help your brain estimate the angle of your elbow, even with your eyes closed.']
    ],
    refs: [
      ['Human muscle spindles · Fine structure of the primary ending','https://pubmed.ncbi.nlm.nih.gov/127831/'],
      ['Muscle spindle function','https://pmc.ncbi.nlm.nih.gov/articles/PMC7788844/'],
      ['The role of PIEZO2 in human mechanosensation','https://pubmed.ncbi.nlm.nih.gov/27653382/'],
      ['Sensorimotor anatomy · Ascending pathways','https://pmc.ncbi.nlm.nih.gov/articles/PMC7069605/']
    ]
  },
  cold: {
    cell: 'Cold-sensitive nerve ending',
    place: 'Skin of the right fingertip',
    physics: 'Local skin temperature',
    mechanism: 'A cool glass draws heat from your fingers. As skin temperature falls, channels called TRPM8 become more likely to open. Positive ions flow into a nerve ending and can trigger spikes. Menthol can open these same channels, which helps explain why mint can feel cold without a drop in temperature.',
    parts: [
      ['Free endings', 'Fine branches reach into the skin. They sample temperature right where the tissue cools.'],
      ['TRPM8 channels', 'These proteins form gates in the nerve membrane. Both cooling and menthol can make them easier to open.'],
      ['Sensory axon', 'The ending is part of the nerve cell itself. Impulses travel along its fiber toward the spinal cord.']
    ],
    route: [
      ['Cold-sensitive ending', 'Cooling changes the firing of this sensory fiber.'],
      ['Dorsal root ganglion', 'The neuron’s cell body lies just outside the spinal cord, beside the incoming fibers.'],
      ['Dorsal horn', 'The signal reaches a spinal relay whose axon crosses to the left and ascends in the spinothalamic tract.'],
      ['Thalamus', 'Neurons here relay information about cooling to several regions of cortex.'],
      ['Posterior insula', 'In brain imaging studies, activity here changes with the degree of cooling on the opposite hand.']
    ],
    refs: [
      ['TRPM8 · The cold and menthol receptor','https://www.ncbi.nlm.nih.gov/books/NBK5238/'],
      ['StatPearls · Spinothalamic tract','https://www.ncbi.nlm.nih.gov/sites/books/NBK507824/'],
      ['A thalamic relay for cold perception in humans','https://pubmed.ncbi.nlm.nih.gov/10200232/'],
      ['Thermosensory activation of human insular cortex','https://pubmed.ncbi.nlm.nih.gov/10649575/']
    ]
  }
};
