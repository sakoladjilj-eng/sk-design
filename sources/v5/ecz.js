/* ================= Eurocode : ce qui dépend de modules chargés plus tard ================= */
PQD[12]=[['H','Hauteur d’étage'],['gi','Giron'],['q_k','Charge Q'],['g2','Revêtement']];
PQD[13]=[['Lx','Longueur de la salle en x'],['Ly','Longueur de la salle en y'],['q_k','Charge Q'],['g2','Revêtement et cloisons']];
PQD[10]=[['Lx','Portée en longueur'],['Ly','Portée en largeur'],['q_k','Charge Q'],['g2','Revêtement et cloisons']];
PQD[11]=[['L','Portée d’une travée'],['q_k','Charge Q'],['g2','Revêtement et cloisons'],['lcd','Balcon à droite']];
PQD[14]=[['w_g','Charge G du mur'],['w_q','Charge Q du mur'],['N_g','Charge G du poteau'],['N_q','Charge Q du poteau'],['qRd','Portance du sol'],['df','Profondeur']];
PQD[15]=[['Lx','Portée en x'],['Ly','Portée en y'],['q_k','Charge Q'],['h','Épaisseur de la dalle'],['poteau','Côté des poteaux'],['e_revet','Revêtement']];
PQD[17]=[['L','Portée'],['ent','Écart entre deux poutres'],['q_k','Charge Q'],['hd','Épaisseur de la dalle'],['h','Hauteur de la poutre'],['mu','Frottement μ']];
PQD[18]=[['L','Portée'],['ent','Écart entre deux poutres'],['q_k','Charge Q'],['hd','Épaisseur de la dalle'],['h','Hauteur de la poutre'],['mu','Frottement μ']];
PQD[16]=[['Lx','Portée en x'],['Ly','Portée en y'],['q_k','Charge Q'],['h','Épaisseur de la dalle'],['poteau','Côté des poteaux'],['g2','Revêtement et cloisons']];
MODE.splice(0,MODE.length,...[7,10,16,11,12,13,18,8,14,20].filter(n=>XD[n]).map(n=>MOD6[n-1]));
