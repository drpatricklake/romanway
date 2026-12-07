"""Apply the reviewed Roman history and daily life corrections to the lesson build."""
from pathlib import Path
import json

root = Path(__file__).resolve().parent
page = root.parent / "index.html"
source = page.read_text(encoding="utf-8")


def revise(old, new, count=1):
    global source
    actual = source.count(old)
    if actual != count:
        raise ValueError(f"Expected {count} occurrences of {old[:95]!r}, found {actual}")
    source = source.replace(old, new)


# XI and XVI: distinguish the end of Tarquin's reign from his death in exile.
revise(
    "murdered by the patricians, Brutus and Collatinus",
    "according to Roman tradition, driven from Rome in 509 B.C. in a revolt led by Brutus and Collatinus",
)
revise(
    "What do the violent ends of Servius Tullius and Tarquinius Superbus suggest about politics in early Rome?",
    "What do the murder of Servius Tullius and the expulsion of Tarquinius Superbus suggest about politics in early Rome?",
)
revise(
    "Lesson XXI tells the full story. After the expulsion of Superbus and the kings in general from Rome, the Romans devised a new government headed by two Consuls, who headed an elected legislative body, called the Senate.",
    "Lesson XXI tells the full story. According to Livy, Superbus took refuge at Caere in Etruria and eventually died in exile at Cumae, traditionally dated to about 495 B.C. After his expulsion, the Romans devised a new government headed by two consuls. The Senate advised the magistrates, while the Roman assemblies voted on laws.",
)

# XII: use the revised, readable map key in place of the scanned textbook page.
reference_table = (root / "rome-topography-reference.html").read_text(encoding="utf-8")
revise(
    """fig(img12('reftab'),'The page titled Reference Table for the Regions and Monuments of Ancient Rome, listing each region of Rome and its monuments in Latin with English names.','<b>Reference table for the Regions &amp; Monuments of Ancient Rome.</b> The page from your textbook, which keys the letters and names on the map above. Tap and hold, or open the image in a new tab, to zoom.')""",
    json.dumps(reference_table.strip(), ensure_ascii=False),
)
revise(', "reftab": "@IMG44@"', '')
revise(
    "Nero’s (r. A.D. 54-68) palace complex, known as the Domus Aurea. Adjoining this area were a series of massive, public bathing complexes, the largest of which was built by the emperor Trajan.",
    "Nero’s (r. A.D. 54–68) palace complex, known as the Domus Aurea. Nearby, on the Oppian Hill, Trajan dedicated the largest baths Rome had yet seen in A.D. 109. The Baths of Caracalla later surpassed them, and the Baths of Diocletian became the largest in Rome.",
)
revise("The Domus Augustiana; The Mausoleum of Augustus", "The Domus Augustana; The Mausoleum of Augustus")
revise("The Baths of Titus; The Baths of Domitian;", "The Baths of Titus; The Baths of Trajan;")

# XVIII and XIX: align the house, meals, and dress descriptions with the evidence.
revise("The main open-air area at the front of the house.", "The main reception hall at the front of the house.")
revise(
    "The compluvium was typically marked off by columns that surrounded an impluvium, a pool used to collect and store rainwater.",
    "Rainwater fell through the compluvium into the impluvium, a pool below. In the Tuscan ātrium, beams carried the roof without columns. A tetrastyle ātrium used four columns, and a Corinthian ātrium used more (Vitruvius, 6.3).",
)
revise(
    "The name of this room derives from the Greek word for ‘man’ <i>anēr, andros</i>; the andrōn in a Greek house was typically reserved for entertaining male guests only.",
    "Vitruvius notes that in Roman usage an andrōn was a passageway. In the House of Pansa it connects the ātrium and the peristȳlium. In Greek usage the same word referred to the room where men dined and entertained their guests (Vitruvius, 6.7.5).",
)
revise(
    "fruit was a common dessert, as sugar and butter were both unknown to the Romans, whose primary sweets were fruits, or simple cakes sweetened with honey.",
    "fruit was a common dessert, as were simple cakes sweetened with honey. Olive oil was a staple in Roman kitchens. The Romans knew of butter (<i>būtȳrum</i>), which Pliny the Elder describes as a delicacy among peoples he calls ‘barbarians’ (<i>Natural History</i> 28.35).",
)
revise("roughly rectangular in shape, which, rather than being sewn or pinned, was", "cut in a broad semicircle or a similar curved shape and")
revise(
    "worn by young, male citizens up to the age of 14–16, curule magistrates, and upper-class maidens, prior to marriage.",
    "worn by curule magistrates and traditionally by freeborn children. Boys exchanged it for the <i>toga virilis</i> on coming of age, and girls could exchange it for the <i>stola</i> at marriage.",
)
revise(
    "The stola was the official dress of a Roman matron, or married woman. As with the peplos and chiton above, the stola was essentially a variation of the basic tunica design, but was cut to full body length when ungirded. The stola, like the peplos, was open at both sides above the waist, thus requiring brooches at the shoulders to fasten it. As with the tunica for upper-class men, the stola had distinctive stripes, or borders, but rather than being vertical, these colored borders ran around the neck and at the lower edge of the bottom of the stola. Sleeves were provided either by the interior tunica or the stola itself, but typically not by both garments.",
    "The stola was the traditional dress of the Roman matron, a married Roman citizen woman. It was a long, sleeveless garment worn over a tunica and suspended from shoulder straps. Roman authors associate it with an <i>īnstita</i>, usually understood as a border or flounce at the lower hem.",
)

# XXVIII and XXIX: distinguish senatorial advice, legislation, and imperium.
revise(
    "Set the legislative agenda for the other Assemblies.",
    "Influenced legislation through its advice. Magistrates convened the assemblies and proposed bills, often after seeking a senātūs cōnsultum (a Senate decree).",
)
revise("Voted on legislation proposed by the Senate.", "Voted on legislation proposed by the presiding magistrate.", 2)
revise(
    "Initially passed legislation that applied only to the plebeian class.",
    "Voted on measures proposed by tribunes of the plebs. After the Lex Hortensia of 287 B.C., its decisions bound all Roman citizens.",
)
revise(
    "all of which either ceased to exist or saw their responsibilities absorbed by the Senate by the time of the late Republic in the 1st c. A.D.",
    "whose roles continued to evolve in the late Republic and under the emperors",
)
revise("['Quaestor','30','1 year','Imperium',", "['Quaestor','30','1 year','',")
revise("['Aedile','37','1 year','Imperium',", "['Aedile','37','1 year','',")
revise(
    "['Tribune of the Plebs','27','','Prerequisite: Military Tribune',",
    "['Tribune of the Plebs','','1 year','Restricted to plebeians',",
)
revise(
    "Each office of the Cursus carries <i>imperium</i>, the “power” of command, and the length of the term of an office is the length of its holder’s imperium.",
    "Among the offices listed here, consuls, praetors, and dictators held <i>imperium</i>, the authority to exercise command. Quaestors, aediles, and tribunes of the plebs exercised powers specific to their offices.",
)

# XXX, XXXII, and XXXIV: distinguish campaigns from their aftermath.
revise(
    "The Pyrrhic War (280-272 B.C.)–Rome effectively dominates the Italian peninsula.",
    "the Pyrrhic War (280–275 B.C.)–Rome gained the upper hand in Italy. Tarentum fell to Rome in 272 B.C.",
)
revise(
    "and The Pyrrhic War (280–272 B.C.), Rome grew",
    "and the Pyrrhic War (280–275 B.C.), followed by the fall of Tarentum in 272 B.C., Rome grew",
)
revise(
    "The Samnites thus became a client state to Rome, and in the ensuing military triumph, the body of Samnite military commander, Gaius Pontius, was paraded through the city, beheaded.",
    "The Samnites thus became a client state to Rome. In 292 B.C., two years before the peace, the consul Quintus Fabius Maximus Gurges celebrated a triumph for a victory won with the help of his father, Quintus Fabius Maximus Rullianus. Livy’s epitome records that the captive Samnite commander Gaius Pontius was led in the procession and then beheaded.",
)
revise(" gaining a critically important seaport on the Adriatic Sea", " gaining a critically important seaport on the Gulf of Tarentum")
revise(
    "The sphere of the naval war expands to Corsica and Sardinia. The Romans are victorious at Mylae, Corsica and unveil the use of the corvus, but are repulsed at Sulci, Sardinia.",
    "The Romans win off Mylae on Sicily’s northern coast, using the corvus to board Carthaginian ships. Fighting spreads to Sardinia, where the Romans defeat the Carthaginians at Sulci.",
)
revise("The First Punic War (264–246 B.C.)", "the First Punic War (264–241 B.C.)")

# XXXIX–XLII: distinguish the Pergamene bequest, Marius' consulships, and the Carrhae traditions.
revise(
    "Marius (Populares), consul five times and uncle to Julius Caesar, defeats the Cimbri and Teutones; after a Civil War against Sulla, he transforms the Roman military from a militia to a professional standing army (107 B.C.), permanently tying the loyalty of an army to its general rather than The Republic.",
    "Marius (Populares), a seven-time consul and uncle by marriage to Julius Caesar, first held the consulship in 107 B.C. and took command against Jugurtha. He recruited citizens without the customary property qualification, later defeated the Teutones and Cimbri, and became a rival of Sulla.",
)
revise("his fellow tribune, Octavus, who had planned to veto his proposal", "his fellow tribune, Marcus Octavius, who had planned to veto his proposal")
revise(
    "sought a second term as tribune and even appealed to a foreign power, Attalus III of Pergamon, to help  fund his reforms, when the Senate withheld monetary support.",
    "sought a second term as tribune. When Attalus III of Pergamon died and left his kingdom to the Roman people in his will, Tiberius proposed using money from the royal treasury to help the recipients of his land grants equip and work their farms.",
)
revise(
    "he successfully campaigned in 104 B.C. to  become consul.",
    "he was elected consul for 107 B.C. and took over the war from Metellus. His second consulship began in 104 B.C., when Rome faced the threat of the Cimbri and their allies.",
)
revise(
    'Marius  harassed the forces of the Teutones and set a brilliant ambush to eliminate the entirety of their  forces.After being elected to his fifth consulship and <b> </b> deferring his triumph,',
    'Marius defeated the Teutones at Aquae Sextiae in 102 B.C. After being elected to his fifth consulship and deferring his triumph,',
)
revise(
    'Marius routed the Cimbri, killing upwards of popularity and  deemed ‘the third founder of Rome’, 120,000 men.',
    'Marius and his fellow commander Quintus Lutatius Catulus defeated the Cimbri. The victory brought Marius renewed popularity, and he was hailed as Rome’s third founder.',
)
revise(
    "Crassus lost the entirety of his army, c. 30,000 men, and its standards, along with his own life and that of his son, Publius, at the Battle of Carrhae in 53 B.C. The Roman legions, in the flat, desert terrain of what is present-day Iran, proved to be no match",
    "Crassus lost much of his army and its standards at Carrhae in 53 B.C. His son Publius died in the battle, and Crassus himself was killed in a clash during a subsequent parley. On the plains around Carrhae (modern Harran in southeastern Turkey, near the Syrian border), the Roman legions proved to be no match",
)
revise(
    '<b>70. The Torture of Crassus</b> by Tangopaso is in the pubic domain.',
    '<b>70. The Torture of Crassus.</b> Cassius Dio (40.27.3) reports a tradition that the Parthians poured molten gold into Crassus’ mouth after his death. Plutarch (<i>Crassus</i> 31–33) describes a clash during parley and recounts how Crassus’ severed head was used in a performance of Euripides’ <i>Bacchae</i>. Appian (<i>Mithridatic Wars</i> 21) tells a similar molten-gold story about the Roman commander Manius Aquillius. Image by Tangopaso, public domain.',
    2,
)

# XLIV–XLIX: align the prose, reading introduction, questions, and captions.
revise("Gregovia", "Gergovia")
revise("the only two enlisted men whom Caesar names in the whole work", "rival centurions whose story Caesar tells in Book 5")
revise(" Pullo and Vorenus are the only two enlisted men that Caesar ever mentions by name in the whole of <i>De Bello Gallico</i>.", "")
revise("two enlisted men, Pullo and Vorenus,", "two centurions, Pullo and Vorenus,", 2)
revise(
    "The highest position for an enlisted man was the <i>primus pilus</i>, ‘the first spear’: the most respected enlisted man in a Roman legion, who stood at the forefront",
    "The <i>prīmus pīlus</i>, ‘the first spear’, was the senior centurion of a Roman legion and stood at the forefront",
)
revise(
    "The highest position for an enlisted man was the prīmus pīlus, ‘the  first spear’. This man was the most respected enlisted man in a Roman legion and stood at the forefront",
    "The prīmus pīlus, ‘the first spear’, was the senior centurion of a Roman legion and stood at the forefront",
)
revise(
    '"The highest position for an enlisted man was the", "primus pilus"',
    '"The senior centurion of a Roman legion was the", "primus pilus"',
)
revise("pardoned all of Pompey’s enemies  and even those", "pardoned many of Pompey’s supporters and restored the civic rights of those")
revise(
    "This province was under the control of Brutus.",
    "Decimus Junius Brutus, one of Caesar’s assassins, governed the province. When he refused to surrender it, Antony besieged him at Mutina (modern Modena).",
)
revise(
    "In the ensuing Battle of Mutina  in 43 B.C., the Senatorial forces were victorious, but both consular commanders, Hirtius and Pansa, died.",
    "In 43 B.C., forces under the consuls Hirtius and Pansa and the young Octavian lifted the siege after fighting at Forum Gallorum and Mutina. Pansa died of wounds suffered at Forum Gallorum, and Hirtius fell at Mutina.",
)
revise(
    "In the aftermath, Octavian refused to cooperate with Brutus, as he was one of the leading assassins of his  great-uncle Caesar. As a result, the majority of the army shifted their loyalty to Octavian.",
    "After the siege, the Senate gave Decimus Brutus command against Antony. Octavian refused to put his troops under the command of one of Caesar’s assassins, and many of the consular troops rallied to Octavian.",
)
revise(
    "in 32 B.C. Antony was relieved of his consulship, branded a  traitor and enemy to the State, and the Senate declared war on Cleopatra.",
    "in 32 B.C. Antony was stripped of his powers and of the consulship he was due to assume in 31 B.C. The Senate declared war on Cleopatra.",
)
revise("took an earnest interest in public mortality", "took an earnest interest in public morality")

# LII–LVII: normalize names and dates, and distinguish reported plans from events.
revise("The Emperor Tiberius (42 B.C.–A.D. 31)", "The Emperor Tiberius (42 B.C.–A.D. 37)")
revise("Augustus’ second wife", "Augustus’ third wife")
revise(
    "Claudius’ father, Drusus, was the younger brother of Germanicus, Caligula’s father, thus making him the Uncle to the late Emperor.",
    "Claudius was the younger brother of Germanicus, Caligula’s father, and thus the late emperor’s uncle.",
)
revise(
    "were a major draw on the imperial treasury and perhaps caused or were severely exacerbated by Empire-wide deflation.",
    "placed a strain on imperial finances. Nero also debased the denarius, reducing the silver content of Rome’s principal silver coin.",
)
revise("besieged the city in 70 B.C.", "besieged the city in A.D. 70")
revise("<i>trumpets from </i> <i>Jericho, and the </i>", "<i>silver trumpets from the Second Temple, and the </i>")
revise("ANTONIUS PIUS", "ANTONINUS PIUS")
revise("A Bust of Antonius Pius", "A Bust of Antoninus Pius", 3)
revise("Antonius’ daughter, Faustina", "Antoninus’ daughter, Faustina", 2)
revise("after Antonius died", "after Antoninus died", 2)
revise(
    "The work solidified his reputation as a formidable and influential philosopher",
    "According to the <i>Historia Augusta</i> (<i>Marcus Aurelius</i> 24.5–6), Marcus hoped to make Marcomannia and Sarmatia Roman provinces. After his death in A.D. 180, Commodus made peace with the peoples across the Danube, and the proposed provinces never came into being. The <i>Meditations</i> solidified Marcus’ reputation as a formidable and influential philosopher",
)
revise("Gordion III", "Gordian III")
revise(
    "Became emperor after ousting the Emperor Pertinax and defeating rival claimant, Pescennius Niger, in civil war; as well as Clodius Albinus.",
    "After the Praetorian Guard murdered Pertinax, Severus presented himself as his avenger and marched on Rome. The Senate condemned Didius Julianus and recognized Severus as emperor. Severus then defeated his rivals Pescennius Niger and Clodius Albinus in civil war.",
)
revise("comprised the Roman economy", "compromised the Roman economy")
revise("the  Gallic sack of 390 B.C. more than six centuries prior.", "the Gallic sack of Rome, traditionally dated to 390 B.C., nearly seven centuries earlier.")

page.write_text(source, encoding="utf-8")
