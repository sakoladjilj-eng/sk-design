/* ================= Eurocode : ce qui dépend de modules chargés plus tard ================= */
PQD[12]=[['H','Hauteur d’étage'],['gi','Giron'],['q_k','Charge Q'],['g2','Revêtement']];
PQD[13]=[['Lx','Longueur de la salle en x'],['Ly','Longueur de la salle en y'],['q_k','Charge Q'],['g2','Revêtement et cloisons']];
PQD[10]=[['Lx','Portée en longueur'],['Ly','Portée en largeur'],['q_k','Charge Q'],['g2','Revêtement et cloisons']];
PQD[11]=[['L','Portée d’une travée'],['q_k','Charge Q'],['g2','Revêtement et cloisons'],['lcd','Balcon à droite']];
MODE.splice(0,MODE.length,...[7,10,11,12,13,8,14].filter(n=>XD[n]).map(n=>MOD6[n-1]));
