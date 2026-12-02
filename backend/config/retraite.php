<?php

return [
    'age_limite'        => ['defaut' => 60, 'par_corps' => [
        
    ]],
    'anciennete_min'    => 30,  
    'proportionnelle_min' => 25, 
    'compensateur'      => ['age_min' => 45, 'age_max' => 55], 
    'rappel_jours'      => 180,  
    'mois_indemnite_max'=> 12,   
    'regimes' => [
        
        'limite_age'       => ['statuts' => ['fonctionnaire']],
        'anciennete'       => ['statuts' => ['fonctionnaire']],
        'proportionnelle'  => ['statuts' => ['fonctionnaire']],
        'compensateur'     => ['statuts' => ['fonctionnaire']],
    ],
];