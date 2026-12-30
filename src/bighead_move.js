(function () {
  'use strict';
  const TAB = {"units":"metres, seconds, degrees","rig":{"bar_rest":[0.0,0.05,4.05],"pelvis_from_bar":[0.0,0.45,-1.97],"spine_L":[0.66,1.51],"neck_root":[0,-0.3,0.1],"neck_L":[0.75,0.75],"head_back":0.45,"head_up":1.17,"head_down":1.29,"head_halfwidth":0.8,"legs":[{"hip":[-0.34,-0.08,-0.03],"L":[1.137,1.562],"ankle_from_toe":[0.06,0.37,0.36],"toe":[-0.68,-0.62],"knee":[-0.35,1]},{"hip":[0.34,-0.08,-0.03],"L":[0.95,1.727],"ankle_from_toe":[-0.07,0.4,0.44],"toe":[0.62,-1.05],"knee":[0.4,1]},{"hip":[0.03,0.1,-0.05],"L":[1.167,1.336],"ankle_from_toe":[0.02,0.3,0.42],"toe":[0,0.55],"knee":[0.1,1]}],"arms":[{"kind":"long","root":[-2.02,0.154,-0.852],"L":[1.28,1.405],"u":[0.0703,0.0937,-0.9931],"f":[-0.0392,-0.1922,-0.9806],"th":0.105,"hs":0.5,"grip":true,"run":1},{"kind":"long","root":[-1.78,-0.029,-0.768],"L":[1.036,1.143],"u":[-0.1042,0.1158,-0.9878],"f":[0.0577,-0.2362,-0.97],"th":0.085,"hs":0.4,"grip":true,"run":0},{"kind":"long","root":[-2.08,0.504,-0.875],"L":[1.098,1.196],"u":[-0.2049,0.1093,-0.9727],"f":[0.115,-0.2257,-0.9674],"th":0.09,"hs":0.42,"grip":true,"run":0},{"kind":"long","root":[-1.55,0.384,-0.698],"L":[1.447,1.584],"u":[0.0311,0.0829,-0.9961],"f":[-0.0174,-0.1704,-0.9852],"th":0.11,"hs":0.52,"grip":true,"run":2},{"kind":"long","root":[-1.72,0.649,-0.749],"L":[0.901,1.001],"u":[-0.0999,0.1332,-0.986],"f":[0.0549,-0.2697,-0.9614],"th":0.07,"hs":0.34,"grip":false,"run":0},{"kind":"long","root":[2.05,0.09,-0.682],"L":[1.267,1.39],"u":[0.0852,0.0947,-0.9919],"f":[-0.0475,-0.1943,-0.9798],"th":0.1,"hs":0.48,"grip":true,"run":2},{"kind":"long","root":[1.78,0.27,-0.607],"L":[1.467,1.606],"u":[-0.0368,0.0818,-0.996],"f":[0.0206,-0.1682,-0.9855],"th":0.11,"hs":0.54,"grip":true,"run":1},{"kind":"long","root":[2.12,0.461,-0.701],"L":[1.004,1.087],"u":[0.2689,0.1195,-0.9557],"f":[-0.1518,-0.2485,-0.9567],"th":0.08,"hs":0.38,"grip":false,"run":0},{"kind":"long","root":[1.55,-0.086,-0.539],"L":[1.096,1.208],"u":[0.0821,0.1095,-0.9906],"f":[-0.0455,-0.2236,-0.9736],"th":0.075,"hs":0.36,"grip":true,"run":0},{"kind":"long","root":[-1.32,-0.003,-0.63],"L":[1.197,1.314],"u":[-0.0903,0.1003,-0.9909],"f":[0.0502,-0.2054,-0.9774],"th":0.08,"hs":0.4,"grip":true,"run":2},{"kind":"long","root":[1.32,0.374,-0.465],"L":[1.298,1.423],"u":[0.0694,0.0925,-0.9933],"f":[-0.0386,-0.1897,-0.9811],"th":0.085,"hs":0.42,"grip":true,"run":1},{"kind":"long","root":[-2.2,0.304,-0.927],"L":[0.745,0.805],"u":[-0.3627,0.1612,-0.9179],"f":[0.2049,-0.3354,-0.9195],"th":0.07,"hs":0.36,"grip":false,"run":0},{"kind":"long","root":[1.98,0.67,-0.663],"L":[0.885,0.974],"u":[0.2034,0.1356,-0.9697],"f":[-0.1129,-0.2772,-0.9542],"th":0.075,"hs":0.38,"grip":false,"run":0},{"kind":"long","root":[-0.75,0.601,-0.442],"L":[1.337,1.462],"u":[-0.101,0.0898,-0.9908],"f":[0.0564,-0.1847,-0.9812],"th":0.085,"hs":0.42,"grip":true,"run":1},{"kind":"long","root":[-0.2,0.723,-0.264],"L":[1.179,1.297],"u":[-0.0763,0.1018,-0.9919],"f":[0.0424,-0.2082,-0.9772],"th":0.07,"hs":0.34,"grip":false,"run":0},{"kind":"long","root":[0.6,0.761,-0.253],"L":[1.545,1.686],"u":[0.0874,0.0777,-0.9931],"f":[-0.0489,-0.1601,-0.9859],"th":0.09,"hs":0.46,"grip":true,"run":2},{"kind":"long","root":[1.15,0.581,-0.409],"L":[1.277,1.401],"u":[0.0705,0.094,-0.9931],"f":[-0.0393,-0.1927,-0.9805],"th":0.08,"hs":0.4,"grip":true,"run":0},{"kind":"short","root":[-1.75,-0.27,-0.759],"L":[0.331,0.149],"u":[-0.1509,-0.845,-0.513],"f":[-0.3349,-0.8539,0.3985],"th":0.07,"hs":0.31,"grip":false,"run":0},{"kind":"short","root":[-1.5,-0.292,-0.804],"L":[0.404,0.285],"u":[-0.1238,-0.6934,-0.7099],"f":[0.0,-0.7557,-0.6549],"th":0.07,"hs":0.31,"grip":false,"run":0},{"kind":"short","root":[-1.28,-0.331,-0.618],"L":[0.37,0.24],"u":[-0.1351,-0.7567,-0.6396],"f":[0.2082,-0.7391,-0.6406],"th":0.07,"hs":0.31,"grip":false,"run":0},{"kind":"short","root":[-1.08,-0.374,-0.675],"L":[0.34,0.162],"u":[-0.147,-0.823,-0.5487],"f":[-0.3079,-0.8622,0.4023],"th":0.07,"hs":0.31,"grip":false,"run":0},{"kind":"short","root":[-0.9,-0.413,-0.494],"L":[0.416,0.301],"u":[-0.1202,-0.6734,-0.7295],"f":[0.0,-0.7557,-0.6549],"th":0.07,"hs":0.31,"grip":false,"run":0},{"kind":"short","root":[-1.4,-0.308,-0.774],"L":[0.381,0.216],"u":[-0.1313,-0.7351,-0.6651],"f":[0.232,-0.8815,0.4114],"th":0.07,"hs":0.31,"grip":false,"run":0},{"kind":"short","root":[-1.0,-0.392,-0.528],"L":[0.35,0.208],"u":[-0.143,-0.8008,-0.5816],"f":[-0.2405,-0.7335,-0.6357],"th":0.07,"hs":0.31,"grip":false,"run":0},{"kind":"short","root":[0.92,-0.372,-0.455],"L":[0.428,0.265],"u":[0.1168,-0.654,-0.7474],"f":[0.0,-0.9062,0.4229],"th":0.07,"hs":0.31,"grip":false,"run":0},{"kind":"short","root":[1.08,-0.384,-0.386],"L":[0.392,0.273],"u":[0.1275,-0.714,-0.6885],"f":[0.1834,-0.7429,-0.6438],"th":0.07,"hs":0.31,"grip":false,"run":0},{"kind":"short","root":[1.3,-0.395,-0.579],"L":[0.36,0.189],"u":[0.139,-0.7787,-0.6118],"f":[-0.2648,-0.8738,0.4078],"th":0.07,"hs":0.31,"grip":false,"run":0},{"kind":"short","root":[1.5,-0.39,-0.523],"L":[0.331,0.169],"u":[0.1509,-0.845,-0.513],"f":[0.0,-0.7557,-0.6549],"th":0.07,"hs":0.31,"grip":false,"run":0},{"kind":"short","root":[1.72,-0.362,-0.71],"L":[0.404,0.242],"u":[0.1238,-0.6934,-0.7099],"f":[0.2062,-0.8867,0.4138],"th":0.07,"hs":0.31,"grip":false,"run":0},{"kind":"short","root":[1.2,-0.392,-0.425],"L":[0.37,0.24],"u":[0.1351,-0.7567,-0.6396],"f":[-0.2082,-0.7391,-0.6406],"th":0.07,"hs":0.31,"grip":false,"run":0},{"kind":"short","root":[1.62,-0.378,-0.681],"L":[0.34,0.185],"u":[0.147,-0.823,-0.5487],"f":[0.0,-0.7557,-0.6549],"th":0.07,"hs":0.31,"grip":false,"run":0},{"kind":"short","root":[1.42,-0.394,-0.498],"L":[0.416,0.256],"u":[0.1202,-0.6734,-0.7295],"f":[0.1953,-0.8887,0.4147],"th":0.07,"hs":0.31,"grip":false,"run":0},{"kind":"short","root":[-1.62,-0.279,-0.839],"L":[0.381,0.256],"u":[-0.1313,-0.7351,-0.6651],"f":[-0.195,-0.7412,-0.6424],"th":0.07,"hs":0.31,"grip":false,"run":0},{"kind":"short","root":[0.86,-0.367,-0.317],"L":[0.35,0.168],"u":[0.143,-0.8008,-0.5816],"f":[0.0,-0.9062,0.4229],"th":0.07,"hs":0.31,"grip":false,"run":0},{"kind":"short","root":[-0.84,-0.424,-0.593],"L":[0.428,0.322],"u":[-0.1168,-0.654,-0.7474],"f":[0.1555,-0.7465,-0.647],"th":0.07,"hs":0.31,"grip":false,"run":0},{"kind":"short","root":[1.85,-0.334,-0.627],"L":[0.392,0.229],"u":[0.1275,-0.714,-0.6885],"f":[-0.2183,-0.8843,0.4127],"th":0.07,"hs":0.31,"grip":false,"run":0},{"kind":"short","root":[-1.9,-0.266,-0.928],"L":[0.36,0.218],"u":[-0.139,-0.7787,-0.6118],"f":[0.0,-0.7557,-0.6549],"th":0.07,"hs":0.31,"grip":false,"run":0},{"kind":"short","root":[1.15,-0.389,-0.409],"L":[0.331,0.149],"u":[0.1509,-0.845,-0.513],"f":[0.3349,-0.8539,0.3985],"th":0.07,"hs":0.31,"grip":false,"run":0},{"kind":"short","root":[-1.2,-0.347,-0.713],"L":[0.404,0.289],"u":[-0.1238,-0.6934,-0.7099],"f":[-0.1731,-0.7443,-0.645],"th":0.07,"hs":0.31,"grip":false,"run":0},{"kind":"short","root":[-0.35,0.411,-0.306],"L":[0.27,0.196],"u":[-0.1852,0.4444,-0.8765],"f":[0.0,-0.9062,0.4229],"th":0.07,"hs":0.31,"grip":false,"run":0},{"kind":"short","root":[0.4,0.502,-0.342],"L":[0.227,0.192],"u":[0.2198,0.5275,-0.8206],"f":[0.2606,-0.7296,-0.6323],"th":0.07,"hs":0.31,"grip":false,"run":0},{"kind":"brute","root":[-1.55,-0.05,0.1],"L":[1.235,1.12],"u":[-0.9717,-0.1215,0.2024],"f":[-0.2232,-0.2678,-0.9373],"th":0.25,"hs":0.62,"grip":true,"run":0},{"kind":"brute","root":[1.35,0.05,0.2],"L":[1.17,0.726],"u":[0.9841,-0.0984,0.1476],"f":[0.3877,-0.4985,-0.7754],"th":0.23,"hs":0.56,"grip":true,"run":0,"note":"build.py holds it straight up; here lowered so the head is highest"},{"kind":"brute","root":[1.75,-0.1,-0.1],"L":[1.146,1.1],"u":[0.9602,-0.2182,-0.1746],"f":[0.1818,-0.5455,-0.8182],"th":0.22,"hs":0.6,"grip":true,"run":0},{"kind":"brute","root":[-0.85,0.25,0.4],"L":[0.77,0.696],"u":[-0.9535,0.286,0.0953],"f":[-0.4444,-0.4444,-0.7778],"th":0.17,"hs":0.44,"grip":false,"run":0,"note":"same"}],"finger":{"base":[-0.2025,-0.0675,0.0675,0.2025],"spread":[-0.33,-0.11,0.11,0.33],"len":[0.62,0.72,0.68,0.5,0.5],"seg":[0.42,0.33,0.25],"palm":0.42,"note":"x hand size hs, as hand() in build.py; index 0..3 = little, ring, middle, index; 4 = thumb"}},"crack":{"src":"measured (study 0596); ring and little angles guessed; snap shortened to the fast part, at most 0.067 s","loop":4.3,"cols":"t, snap seconds, knuckle, middle joint, end joint, 1 = slow creep","fingers":[[[0.133,0.067,-10,20,10,0],[0.4,0.2,20,50,30,1],[0.633,0.067,60,60,30,0],[1.167,0.067,-10,10,5,0],[1.667,0.067,20,60,30,0],[2.0,0.067,60,50,30,0],[2.2,0.067,0,80,40,0],[2.367,0.067,60,40,20,0],[2.667,0.067,70,20,10,0],[2.933,0.067,20,60,30,0],[3.367,0.067,0,10,5,0],[3.467,0.067,-10,90,45,0],[3.9,0.067,50,70,40,0]],[[0.133,0.067,0,25,10,0],[0.4,0.2,20,60,30,1],[0.633,0.067,50,70,40,0],[1.1,0.067,0,90,50,0],[1.3,0.067,0,20,5,0],[1.667,0.067,10,80,40,0],[2.067,0.067,45,45,25,0],[2.2,0.067,5,90,45,0],[2.367,0.067,50,30,20,0],[2.5,0.067,70,5,5,0],[3.0,0.067,60,80,50,0],[3.333,0.067,0,20,10,0],[3.467,0.067,-10,95,50,0],[3.9,0.067,50,55,30,0]],[[0.133,0.067,-30,42,8,0],[0.433,0.067,-43,67,29,0],[0.7,0.067,-25,88,35,0],[1.267,0.033,-7,55,21,0],[1.367,0.067,-7,15,-3,0],[1.667,0.033,-26,69,38,0],[1.733,0.067,-22,78,44,0],[2.067,0.067,20,60,40,0],[2.167,0.067,-15,84,35,0],[2.367,0.067,30,50,30,0],[2.5,0.067,-15,80,40,0],[2.633,0.067,0,30,10,0],[3.467,0.067,-26,105,50,0],[3.867,0.067,-15,85,45,0]],[[0.033,0.033,-24,55,19,0],[0.8,0.067,-16,85,56,0],[0.9,0.133,-15,98,56,1],[1.167,0.067,37,95,39,0],[1.267,0.067,58,64,27,0],[1.633,0.067,32,10,10,0],[1.7,0.033,7,66,59,0],[2.033,0.033,19,28,7,0],[2.1,0.067,-2,83,63,0],[2.2,0.033,13,102,34,0],[2.3,0.067,15,29,7,0],[2.467,0.067,-6,59,39,0],[2.633,0.067,0,34,11,0],[2.733,0.033,7,14,0,0],[3.467,0.067,-26,107,64,0],[3.867,0.067,-7,63,38,0],[4.1,0.067,-18,74,53,0]],[[0.033,0.067,0,-4,-8,0],[0.833,0.067,7,39,78,0],[1.1,0.067,9,-3,-6,0],[1.233,0.067,30,0,0,0],[1.633,0.067,8,-8,-17,0],[1.767,0.067,12,12,25,0],[2.2,0.033,-3,-10,-19,0],[2.5,0.067,21,3,6,0],[2.867,0.067,-7,-8,-17,0],[2.933,0.033,11,-6,-11,0],[3.0,0.067,31,-4,-9,0],[3.467,0.067,23,38,77,0],[3.833,0.067,9,-8,-17,0],[3.967,0.067,-15,-6,-13,0],[4.1,0.067,30,-4,-7,0]]],"knuckle_add":8,"vary":{"src":"invented","speed":[0.85,1.2],"angle":[1.0,1.25],"reverse":0.5,"train_chance":0.5,"train_t":2.95,"train_step":0.067,"train_deg":40,"train_hold":0.27}},"jerk":{"src":"measured (study 0597)","loop":3.97,"cols":"t, dur, upper arm out from hanging, forearm from down, wrist bend","A":[[0.033,0.133,61,34,58],[0.2,0.133,27,169,41],[0.5,0.167,17,134,70],[0.733,0.2,45,-45,67],[1.033,0.133,19,35,61],[1.733,0.133,14,7,54],[2.2,0.2,23,1,67],[2.633,0.133,19,11,55],[2.967,0.1,20,20,62],[3.067,0.1,17,23,58],[3.533,0.167,23,30,66],[3.733,0.1,27,46,65]],"B":[[0.033,0.133,46,-27,42],[0.233,0.1,37,11,52],[0.467,0.133,35,163,48],[0.833,0.133,57,-98,41],[1.2,0.1,43,174,53],[1.8,0.1,28,-155,25],[2.267,0.133,14,10,44],[2.767,0.233,27,-3,46],[3.067,0.1,25,24,46],[3.3,0.133,26,-160,32],[3.467,0.1,27,36,55]],"use":{"src":"invented","long":{"amp":0.85,"calm":0.08,"chance":0.22,"dur":1.8,"lag":0.09},"short":{"amp":0.75,"calm":0.75,"chance":1,"dur":1,"lag":0.03},"brute":{"amp":0.45,"calm":0.12,"chance":0.4,"dur":1.2,"lag":0.05}}},"walk":{"src":"plant times, swing times, dip depth and timing measured (study 0598); three legs in turn, metres and tilt degrees invented","loop":3.87,"plant":[0,1.03,2.0,2.33,2.5,3.3],"swing":[0.23,0.13,0.2,0.17,0.13,0.17],"leg":[0,1,2,0,1,2],"step_m":0.52,"advance":[-0.12,0.22],"dip":[[0,-0.15],[0.35,0],[0.75,0],[1.13,1],[1.32,1],[1.7,-0.1],[2.08,-0.15],[2.43,1.1],[2.74,1.1],[3.0,0.15],[3.08,0.15],[3.4,0.8],[3.52,0.8],[3.87,-0.15]],"dip_m":0.5,"dip_fwd":0.32,"tilt":[[0,0],[0.65,0],[1.1,12],[1.35,12],[1.8,0],[2.0,-2],[2.4,-12],[2.75,-10],[3.05,0],[3.4,7],[3.55,7],[3.87,0]],"side_step":0.16},"run":{"src":"INVENTED from his words, no run was filmed; body drop and arm throw time measured on dips and arm throws","loop":0.9,"speed":6.0,"arm_plant":[0,0.45],"arm_release":[0.33,0.78],"arm_throw":0.13,"pull":[0.07,0.52],"leg_plant":[0.2,0.33,0.65],"leg_stance":0.24,"v":[[0,0.6],[0.07,1.6],[0.17,1.6],[0.33,0.9],[0.45,0.6],[0.52,1.6],[0.62,1.6],[0.78,0.9],[0.9,0.6]],"z":[[0,-0.18],[0.1,-0.1],[0.24,0.14],[0.36,0.1],[0.45,-0.18],[0.55,-0.1],[0.7,0.14],[0.82,0.05],[0.9,-0.18]],"roll":[[0,-10],[0.2,-6],[0.45,10],[0.65,6],[0.9,-10]],"miss_every":[3,5]},"trees":{"src":"INVENTED from his words (tree to tree)","near_m":6.5,"near_max":12,"cell_m":6.0,"want_hands":5,"want_trunks":3,"min_hands":2,"min_trunks":2,"reach_use":[0.35,0.93],"let_go":0.97,"behind":1.0,"ahead":[-0.2,3.6],"throw_s":[0.12,0.18],"cooldown":[0.15,0.5],"miss":0.22,"slap_hold":[0.08,0.3],"slap_cooldown":[0.4,1.4],"pull_boost":0.7,"pull_s":0.18,"body_r":0.95,"tries":4},"modes":{"src":"invented unless marked; metres in the frame of the monster: f = forward, z = up from the ground (bar) or from the bar (head, pelvis)","stand":{"z":4.05,"pf":-0.45,"pz":-1.97,"pitch":0,"hf":0.75,"hz":1.0,"hp":6,"crack":1.0,"jerk":1.0,"speed":0,"blend":0.8,"yaw_lim":35},"walk":{"z":4.05,"pf":-0.45,"pz":-1.97,"pitch":2,"hf":0.95,"hz":0.62,"hp":8,"crack":1.0,"jerk":0.8,"speed":0.8,"blend":0.6,"yaw_lim":30},"run":{"z":2.83,"pf":-1.3,"pz":-1.25,"pitch":16,"hf":1.7,"hz":-0.5,"hp":4,"crack":1.3,"jerk":1.2,"speed":6.0,"blend":0.33,"yaw_lim":20},"trees":{"z":3.4,"pf":-1.15,"pz":-1.45,"pitch":14,"hf":1.45,"hz":0.1,"hp":6,"crack":1.2,"jerk":1.3,"speed":5.0,"blend":0.45,"yaw_lim":30},"hang":{"z":6.5,"pf":-1.2,"pz":-1.25,"pitch":22,"hf":1.05,"hz":-0.55,"hp":55,"crack":0.7,"jerk":0.5,"speed":1.4,"blend":0.9,"yaw_lim":50},"over":{"z":8.7,"pf":-1.2,"pz":-1.35,"pitch":16,"hf":1.45,"hz":-0.1,"hp":26,"crack":1.3,"jerk":1.5,"speed":9.0,"blend":0.4,"yaw_lim":45},"land":{"z":4.05,"pf":-0.6,"pz":-1.8,"pitch":8,"hf":1.15,"hz":-0.05,"hp":22,"crack":1.0,"jerk":1.0,"speed":2.0,"blend":0.6,"yaw_lim":45},"stare":{"z":5.6,"pf":-1.25,"pz":-1.0,"pitch":30,"hf":1.0,"hz":-1.45,"hp":86,"crack":0.35,"jerk":0.15,"speed":0.6,"blend":1.8,"yaw_lim":60}},"sound":{"src":"invented; samples of MH/voice, there is no slap or drip sample yet so these are stand-ins","crack":{"gap":0.085,"per_s":5,"g":-12},"slap_gap":0.09},"over":{"src":"INVENTED: his words \"speeds over your head, above the tree, dangling and hanging and running\"","up_ms":3.8,"down_ms":3.6,"z_ms2":16.0,"stop_ms2":9.0,"care_ms2":16.0,"hands":{"at_once":3,"want_hands":9,"want_trunks":3,"min_hands":2,"min_trunks":1,"tries":15,"throw_s":[0.1,0.14],"cooldown":[0.04,0.16],"miss":0.1,"behind":1.7,"ahead":[-0.3,3.4]},"plan":{"step":1.0,"side":0.5,"half":6.5,"yaws":[-60,-45,-30,-15,0,15,30,45,60],"centre":0.95,"bar":0.38,"grip":2.15}},"director":{"src":"INVENTED rules; density of the game forest .06-.07 trunks per m2","dense":[0.05,0.04],"look_m":[4.0,8.0],"dwell":{"walk":2.5,"run":2.0,"trees":3.0,"stand":1.5},"trees_most_s":6.0,"ground_rest_s":2.2,"keep_m":6.0,"near_m":8.5,"fast_ms":2.0,"run_max":7.5,"trees_max":6.4,"over":{"first_s":12.0,"every_s":45.0,"most":3,"behind_m":[5.0,17.0],"player_ms":[1.2,5.0],"speed":[8.5,9.5],"ahead_m":[8.5,14.0],"clear":2.5,"safe_m":7.0,"exits":2,"plan_exits":3,"exit_m":9.0,"exit_half":0.65,"exit_from_deg":60},"block":{"least_s":2.0,"most_s":9.0,"turn_deg":50}},"eyes":{"src":"behaviours approved; hold times = measured finger holds; angles, sizes and chances invented","place":[0.38,-0.66,0.4],"limit":[34,30],"search":[28,17],"spots":[[0,0],[0,-0.35],[0.25,-0.6],[-0.25,-0.6],[0,-1.2],[0,0.05],[0.12,0],[-0.12,0]],"frames":[9,24],"hold_min":3,"least_deg":2.0,"follow_deg":5.0,"stray":0.14,"calm":2.2,"glow_deg":6.0,"pupil":{"search":0.72,"has":0.1,"shrink_frames":3,"widen_s":0.5},"holds_s":[0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.133,0.134,0.166,0.166,0.167,0.2,0.2,0.2,0.2,0.2,0.233,0.233,0.266,0.267,0.267,0.267,0.3,0.333,0.333,0.333,0.367,0.4,0.434,0.467,0.634,0.667,0.734]}};
  const sin = Math.sin, cos = Math.cos, pi = Math.PI, sqrt = Math.sqrt, exp = Math.exp, atan2 = Math.atan2, floor = Math.floor, abs = Math.abs, min = Math.min, max = Math.max, RAD = pi / 180;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const mad = (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const ln = a => sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]);
  const hyp = (x, y) => sqrt(x * x + y * y);
  const DOWN = [0, 0, -1];
  const un = (a, d) => { const l = ln(a); return l > 1e-6 ? [a[0] / l, a[1] / l, a[2] / l] : (d || DOWN); };
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const pmod = (x, m) => { const r = x % m; return r < 0 ? r + m : r; };
  const wrap = a => pmod(a + pi, 2 * pi) - pi;
  const pround = x => { const f = floor(x), d = x - f; return d < .5 ? f : d > .5 ? f + 1 : f % 2 ? f + 1 : f; };
  const r3 = x => pround(x * 1000) / 1000;
  function slerp(a, b, t) {
    let w = Math.acos(clamp(dot(a, b), -1, 1));
    if (w < 1e-3) return b;
    if (w > 3) { b = un(add(b, mul(un(cross(a, [.31, .9, .2])), .3))); w = Math.acos(clamp(dot(a, b), -1, 1)); }
    const s = sin(w); return add(mul(a, sin((1 - t) * w) / s), mul(b, sin(t * w) / s));
  }
  function H() {
    let x = 2166136261;
    for (let i = 0; i < arguments.length; i++) { x = Math.imul(x ^ arguments[i], 16777619); x ^= x >>> 13; }
    x = Math.imul(x, 0x5bd1e995); x ^= x >>> 15; x = Math.imul(x, 0x27d4eb2d); x ^= x >>> 14; return (x >>> 0) / 4294967296;
  }
  function rot(yaw, pitch, roll) {
    const a = cos(yaw), b = sin(yaw), c = cos(pitch), d = sin(pitch), e = cos(roll), f = sin(roll);
    return [[a * e - b * d * f, -b * c, a * f + b * d * e], [b * e + a * d * f, a * c, b * f - a * d * e], [-c * f, d, c * e]];
  }
  const app = (R, v) => [dot(R[0], v), dot(R[1], v), dot(R[2], v)];
  const rz = (c, s, v) => [c * v[0] - s * v[1], s * v[0] + c * v[1], v[2]];
  function keys(k, t) {
    if (t <= k[0][0]) return k[0][1];
    for (let i = 1; i < k.length; i++) if (t < k[i][0]) { const a = k[i - 1], b = k[i]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); }
    return k[k.length - 1][1];
  }
  function ik(root, end, L1, L2, pole) {
    const d = sub(end, root), l = ln(d), D = clamp(l, abs(L1 - L2) + .02, (L1 + L2) * .9995), n = un(d); end = mad(root, n, D);
    const a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = sqrt(max(0, L1 * L1 - a * a)); let q = sub(pole, root); q = mad(q, n, -dot(q, n));
    if (ln(q) < 1e-5) q = cross(n, [1, .2, .1]);
    return [add(mad(root, n, a), mul(un(q), h)), end];
  }
  function swivel(prev, want, n, m) {
    let q1 = mad(want, n, -dot(want, n)), q0 = mad(prev, n, -dot(prev, n));
    if (ln(q0) < 1e-4) return un(q1);
    q0 = un(q0); q1 = un(q1, q0); const b = cross(n, q0), a = clamp(atan2(dot(q1, b), dot(q1, q0)), -m, m); return add(mul(q0, cos(a)), mul(b, sin(a)));
  }
  const MODES = ['stand', 'walk', 'run', 'trees', 'hang', 'stare', 'over', 'land'], GROUND = { stand: 1, walk: 1, run: 1 };
  const LEAD = { stand: 0, walk: .45, run: .85 }, FAR = { stand: .30, walk: 1.25, run: 1.7 }, UP = { walk: .20, stand: .18, run: .28 }, HEAD = { stand: 1, walk: .8, run: .5 };
  function check(q) { if (!GROUND[q.mode]) throw new Error('bighead_move: mode "' + q.mode + '" is not ported yet (stand, walk, run)'); return q; }
  class Mover {
    constructor(o) {
      const s = this, T = s.T = o.tables || TAB; s.rig = T.rig; s.states = o.states.map(check).sort((a, b) => a.t - b.t); s.player = o.player || null; const seed = s.seed = o.seed === undefined ? 1 : o.seed; s.fps = o.fps || 24; s.sub = o.sub || 2; s.dt = 1 / (s.fps * s.sub); s.old = null;
      s.keep = o.keep === undefined ? 4 : o.keep; s.fingers = o.fingers !== false; s.nearf = o.near || null; s.trunks = (o.trunks || []).map(q => [+q[0], +q[1], +q[2]]);
      s.grid = new Map(); const c = T.trees.cell_m; s.trunks.forEach((q, i) => { const k = floor(q[0] / c) + ',' + floor(q[1] / c); if (!s.grid.has(k)) s.grid.set(k, []); s.grid.get(k).push(i); });
      const heading = o.heading || 0, pos = o.pos || [0, 0];
      s.t = 0; s.n = 0; s.P = []; s.first = 0; s.ev = []; s.pos = [+pos[0], +pos[1], 0]; s.head_ang = heading; s.v = 0; s.vel = [0, 0, 0]; s.nl = [0, 0]; s.dodge = 0; s.near = []; s.near_t = -1;
      s.w = {}; for (const k of MODES) s.w[k] = 0; const m = s.states[0].mode; s.w[m] = 1; s.mode = m; s.mt = 0; s.cyc = 0; s.cycN = 0; s.prev_cyc = 0; s.wrapd = false; s.pull = -9;
      const M = T.modes[m]; s.zs = s.states[0].z === undefined ? M.z : s.states[0].z; const F = s.F(); s.bar = [s.pos[0], s.pos[1], s.zs]; s.pel = add(mad(s.bar, F, M.pf), [0, 0, M.pz]); s.by = heading; s.bp = 0; s.br = 0; s.brv = 0; s.swing = 0; s.swv = 0; s.slip = 0;
      s.hd = { off: [0, M.hf, M.hz], a: [0, 0, 0], tw: [0, 0], from: [0, 0], to: null, t: 0, k: 0 }; s.drips = []; s.drip_t = 0; s.miss_c = 3; s.missed = 0; s.Wk = [m]; s.Wv = [1]; s.W = null; s.plr = null;
      const c_ = cos(heading), s_ = sin(heading);
      s.legs = s.rig.legs.map(g => { const toe = add([s.pel[0], s.pel[1], 0], rz(c_, s_, [g.toe[0], g.toe[1], .06])); return { st: 'plant', toe, yaw: heading, t: 0, dur: .2, frm: toe, to: null, fyaw: heading, planted: 0, sw: [0, 0], snap: 0, k: 0, pk: null }; });
      const C = T.crack, V = C.vary;
      s.arms = s.rig.arms.map((g, i) => {
        const a = { g, i, L1: g.L[0], L2: g.L[1], kind: g.kind, side: g.root[0] > 0 ? 1 : -1, tab: 'AB'[i % 2], sp: .8 + .4 * H(seed, i, 1), clk: 3.97 * H(seed, i, 2), k: 0 }, K = T.jerk[a.tab];
        while (a.k < K.length - 1 && K[a.k + 1][0] <= a.clk) a.k++;
        a.loop = 0; a.age = 9; a.dur = .1; a.u = a.u0 = a.u1 = un(g.u); a.f = a.f0 = a.f1 = un(g.f); a.wb = a.wb0 = a.wb1 = 55; a.st = 'free'; a.a = 0; a.a0 = 0; a.anc = null; a.t0 = 0; a.tr = -1; a.cool = .1 + .5 * H(seed, i, 3); a.nk = 0; a.pend = [0, 0, 0, 0, 0, 0, 0, 0]; a.hdir = null;
        a.az = [a.side * (.55 + .4 * H(seed, i, 4)), a.kind !== 'brute' ? -(.25 + .6 * H(seed, i, 5)) : -.25, 0]; a.rootp = null; a.snap = 1; a.nrm = null; a.anc_h = null; a.pe = null; a.big = true; a.dur2 = 0; a.kind2 = ''; a.hold = 0; a.dr = 0;
        if (g.root[1] > .4) a.az = [a.az[0], .3, 0];
        a.az = un(a.az); a.ru = un(g.u); a.rf = un(g.f);
        const h = a.hand = { sp: V.speed[0] + (V.speed[1] - V.speed[0]) * H(seed, i, 6), am: V.angle[0] + (V.angle[1] - V.angle[0]) * H(seed, i, 7), rev: H(seed, i, 8) < V.reverse, clk: C.loop * pmod(i * .6180339887 + H(seed, 99), 1), loop: 0, train: 9, tr_done: true, off: false, fi: [] };
        for (let j = 0; j < 5; j++) { const f = { tb: C.fingers[h.rev && j < 4 ? 3 - j : j], k: -1, loop: 0, cur: null, frm: null, to: null, age: 9, dur: .05, snap: 0, out: null }; h.fi.push(f); s.fsync(a, f, j); f.out = f.cur; }
        return a;
      });
      s.P.push(s.solve(0));
    }
    F() { return [sin(this.head_ang), -cos(this.head_ang), 0]; }
    X() { return [cos(this.head_ang), sin(this.head_ang), 0]; }
    where(t) { const p = this.player; return typeof p === 'function' ? p(t) : p; }
    fsync(a, f, j) {
      const h = a.hand; f.k = -1; for (let q = 0; q < f.tb.length; q++) if (f.tb[q][0] <= h.clk) f.k = q;
      f.loop = f.k >= 0 ? h.loop : h.loop - 1; f.k = pmod(f.k, f.tb.length); f.cur = f.frm = f.to = this.ftarget(h, f, a.i, j); f.age = 9;
    }
    ftarget(h, f, i, j) {
      const q = f.tb[f.k], j2 = .93 + .14 * H(this.seed, i, j, f.k, f.loop), a = h.am * j2;
      if (j === 4) return [q[2], q[3] * a, q[4] * a];
      return [q[2] + this.T.crack.knuckle_add, min(112, q[3] * a), min(75, q[4] * a)];
    }
    event(kind, p, more) { this.ev.push(Object.assign({ t: r3(this.t), kind, p, mode: this.mode }, more)); }
    state(t) { let c = this.states[0]; for (const q of this.states) if (q.t <= t + 1e-6) c = q; return c; }
    go(mode, more) {
      const q = check(Object.assign({}, more, { t: this.t, mode })); this.states = this.states.filter(k => k.t <= this.t + 1e-6).slice(-1).concat(q);
    }
    mix(n) { const MO = this.T.modes; let r = 0; for (let i = 0; i < this.Wk.length; i++) r += this.Wv[i] * MO[this.Wk[i]][n]; return r; }
    wt(k) { const i = this.Wk.indexOf(k); return i < 0 ? 0 : this.Wv[i]; }
    crossed(x) { return (this.prev_cyc < x && x <= this.cyc) || (this.wrapd && (x > this.prev_cyc || x <= this.cyc)); }
    step() {
      const s = this, T = s.T, dt = s.dt; s.prev = [s.bar, s.by, s.bp, s.br, s.pel]; s.n++; const t = s.t = s.n * dt, st = s.state(t), mode = st.mode, MO = T.modes;
      if (mode !== s.mode) { s.mode = mode; s.cyc = mode !== 'walk' ? 0 : .3; s.prev_cyc = s.cyc; s.mt = t; }
      let tot = 0; const b = dt / MO[mode].blend;
      for (const k of MODES) { s.w[k] = clamp(s.w[k] + (k === mode ? b : -b), 0, 1); tot += smooth(s.w[k]); }
      s.Wk = []; s.Wv = []; s.W = {}; for (const k of MODES) if (s.w[k] > 0) { const v = smooth(s.w[k]) / tot; s.Wk.push(k); s.Wv.push(v); s.W[k] = v; }
      const loop = mode === 'walk' ? T.walk.loop : T.run.loop; s.prev_cyc = s.cyc; s.cyc += dt; s.wrapd = false;
      if (s.cyc >= loop) { s.cyc -= loop; s.cycN++; s.wrapd = true; }
      const pl = s.where(t); let g = st.goal || null; if (g === 'player') g = pl; let F = s.F(), dist = 99, dirv = null, want = s.head_ang, gx = 0, gy = 0; s.plr = pl;
      if (s.near_t < 0 || t - s.near_t > .25) s.find_near();
      if (g) {
        gx = g[0] - s.pos[0]; gy = g[1] - s.pos[1]; dist = hyp(gx, gy); want = atan2(gx, -gy);
        if (mode === 'stand') want = s.head_ang;
      }
      let fc = st.face || null; if (fc === 'player') fc = pl || null;
      if (fc) { want = atan2(fc[0] - s.pos[0], -(fc[1] - s.pos[1])); }
      if (mode === 'run' && s.near.length) {
        let push = 0; const X0 = s.X();
        for (const w of s.near) {
          const r = w[2], q = [w[0] - s.pos[0], w[1] - s.pos[1], 0], fw = dot(q, F), la = dot(q, X0);
          if (-.3 < fw && fw < 6 && abs(la) < 2.1 + r) push += -(la > 0 ? 1 : -1) * (2.1 + r - abs(la)) * min(1, 2.2 / (fw + .6));
        }
        want += clamp(push * .55, -.9, .9);
      }
      s.head_ang = wrap(s.head_ang + clamp(wrap(want - s.head_ang), -dt * 2.4, dt * 2.4)); F = s.F(); const X = s.X();
      if (fc && dist < 50) dirv = g ? [gx / max(dist, .01), gy / max(dist, .01), 0] : F;
      const sp = st.speed === undefined ? MO[mode].speed : st.speed, RU = T.run, WA = T.walk; let v = 0;
      if (mode === 'walk') {
        const a0 = WA.advance[0], a1 = WA.advance[1];
        for (let i = 0; i < WA.plant.length; i++) {
          const p = WA.plant[i], lo = p - WA.swing[i] + a0 + .12, hi = p + a1, c = s.cyc;
          for (let k = 0; k < 3; k++) { const q = k === 0 ? c : k === 1 ? c - loop : c + loop; if (lo <= q && q < hi) { const x = (q - lo) / (hi - lo); v += WA.step_m / (hi - lo) * 6 * x * (1 - x); } }
        }
      } else if (mode === 'run') v = sp * keys(RU.v, s.cyc) / 1.12 * (s.missed === 1 ? .55 : s.missed === 2 ? 1.25 : 1);
      if ((mode === 'run' || mode === 'walk') && g) v = min(v, dist * 2.2);
      s.v += (v - s.v) * (1 - exp(-dt / (mode === 'walk' || mode === 'run' ? .05 : .25)));
      const old = s.pos; s.pos = mad(s.pos, F, s.v * dt);
      s.zs += ((st.z === undefined ? MO[mode].z : st.z) - s.zs) * (1 - exp(-dt / (.35 * MO[mode].blend)));
      const z = s.zs; let zo = 0, pitch = 0, roll = 0, yaw = 0, lat = 0, fwd = 0, pz = s.mix('pz'); const pf = s.mix('pf'), br = .03 * sin(t * 1.9) + .015 * sin(t * 4.3), ww = s.wt('walk');
      if (ww > 0) {
        const c = mode === 'walk' ? s.cyc : 0, dip = keys(WA.dip, c); zo -= ww * dip * WA.dip_m; fwd += ww * dip * WA.dip_fwd; pz += ww * dip * WA.dip_m * .93; pitch += ww * dip * 9; const tl = keys(WA.tilt, c); roll += ww * tl; lat += ww * tl / 12 * WA.side_step; yaw += ww * tl * .6;
      }
      const wr = s.wt('run');
      if (wr > 0 && mode === 'run') { zo += wr * keys(RU.z, s.cyc); roll += wr * keys(RU.roll, s.cyc); yaw -= wr * keys(RU.roll, s.cyc) * .9; }
      const sl = 0; s.slip += (sl - s.slip) * (1 - exp(-dt / .18));
      const k = 95, c = 7.5; s.brv += (k * (roll * RAD - s.br) - c * s.brv) * dt; s.br += s.brv * dt; const sv = s.swv + (k * (lat - s.swing) - c * s.swv) * dt; s.swing = s.swing + sv * dt; s.swv = sv;
      const e = 1 - exp(-dt / .06); s.bp += ((s.mix('pitch') + pitch) * RAD - s.bp) * e; const ye = wrap(s.by - s.head_ang); s.by = s.head_ang + ye + clamp((clamp(yaw * RAD + s.slip, -.9, .9) - ye) * (1 - exp(-dt / .09)), -2.6 * dt, 2.6 * dt);
      const mv = sub(s.pos, old), tb = add(mad(mad(s.pos, F, fwd), X, s.swing), [0, 0, z + zo + br]), b0 = add(s.bar, mv), b1 = lerp(b0, tb, 1 - exp(-dt / .07)), mz = 6.5 * dt; s.bar = [b1[0], b1[1], clamp(b1[2], s.bar[2] - mz, s.bar[2] + mz)];
      const tp = add(mad(mad(s.pos, F, pf + fwd * .15), X, s.swing * .3), [0, 0, z + zo + br * .3 + pz]), p0 = add(s.pel, mv), p1 = lerp(p0, tp, 1 - exp(-dt / .09)); s.pel = [p1[0], p1[1], clamp(p1[2], s.pel[2] - mz, s.pel[2] + mz)];
      s.legs_step(mode, F, X); s.hold(F, X, false);
      s.vel = mul(sub(s.pos, old), 1 / dt);
      s.arms_step(mode, F, X); s.head_step(mode, F, X); s.drip_step(mode);
      const p = s.solve(dt);
      if (s.n % s.sub) s.old = p;
      else {
        if (s.old) for (let i = 0; i < p.arms.length; i++) { const a = p.arms[i], o = s.old.arms[i]; a.snap = a.snap || o.snap; for (let j = 0; j < 5; j++) a.fsnap[j] = a.fsnap[j] || o.fsnap[j]; }
        s.P.push(p);
        if (s.keep) { while (s.P.length > s.keep) { s.P.shift(); s.first++; } if (s.ev.length > 400) s.ev.splice(0, 200); }
      }
    }
    find_near() {
      const s = this, T = s.T.trees, c = T.cell_m, R = T.near_m, q = []; s.near_t = s.t;
      const take = (w, i) => { const d = hyp(w[0] - s.pos[0], w[1] - s.pos[1]); if (d < R) q.push([d, i, w]); };
      if (s.nearf) s.nearf(s.pos[0], s.pos[1], R).forEach(take);
      else if (s.trunks.length) for (let ix = floor((s.pos[0] - R) / c); ix <= floor((s.pos[0] + R) / c); ix++) for (let iy = floor((s.pos[1] - R) / c); iy <= floor((s.pos[1] + R) / c); iy++) { const l = s.grid.get(ix + ',' + iy); if (l) for (const i of l) take(s.trunks[i], i); }
      q.sort((a, b) => a[0] - b[0] || a[1] - b[1]); s.near = q.slice(0, T.near_max).map(w => w[2]);
    }
    barR() { return rot(this.by, this.bp, this.br); }
    release(a) { const s = this, Q = s.T.trees; a.st = 'rel'; a.t0 = s.t; a.a0 = a.a; a.cool = Q.cooldown[0] + (Q.cooldown[1] - Q.cooldown[0]) * H(s.seed, a.i, a.nk, 5); }
    hold(F, X, again) {
      const s = this, R = s.barR(), L = s.rig.spine_L, b0 = s.bar, locks = [], c = cos(s.head_ang), q = sin(s.head_ang); let mv = 0;
      for (const a of s.arms) if (a.st === 'lock') locks.push([a, app(R, a.g.root)]);
      for (let it = 0; it < 16; it++) {
        mv = 0;
        for (const w of s.near) { const dx = s.bar[0] - w[0], dy = s.bar[1] - w[1], l = hyp(dx, dy), m = w[2] + .62; if (l < m) { s.bar = [s.bar[0] + dx / l * (m - l), s.bar[1] + dy / l * (m - l), s.bar[2]]; mv += m - l; } }
        for (let i = 0; i < 3; i++) {
          const l_ = s.legs[i]; if (l_.st !== 'plant') continue;
          const g = s.rig.legs[i], d = sub(s.ankle(i, l_.toe, l_.yaw), add(s.pel, rz(c, q, g.hip))), l = ln(d), m = (g.L[0] + g.L[1]) * .985;
          if (l > m) { s.pel = mad(s.pel, d, (l - m) / l); mv += l - m; }
        }
        { const d = sub(s.bar, s.pel), l = ln(d), m = clamp(l, .9, (L[0] + L[1]) * .98), k = it < 8 ? .65 : 1; if (m !== l) { s.pel = mad(s.pel, d, k * (l - m) / l); s.bar = mad(s.bar, d, -(1 - k) * (l - m) / l); mv += abs(l - m); } }
        for (const w of locks) {
          const a = w[0], d = sub(a.anc, add(s.bar, w[1])), l = ln(d), m = (a.L1 + a.L2) * .985, m0 = max(abs(a.L1 - a.L2) + .05, .17 * (a.L1 + a.L2));
          if (l > m) { s.bar = mad(s.bar, d, (l - m) / l); mv += l - m; } else if (l < m0 && l > 1e-3) { s.bar = mad(s.bar, d, (l - m0) / l); mv += m0 - l; }
        }
        if (mv < 1e-3) break;
      }
      if (mv >= 1e-3 && !again && locks.length) {
        const pb = s.prev; s.bar = pb[0]; s.by = pb[1]; s.bp = pb[2]; s.br = pb[3]; s.brv = 0; s.hold(F, X, true); const e = sub(pb[0], b0); s.pos = [s.pos[0] + e[0], s.pos[1] + e[1], 0]; return;
      }
      const e = sub(s.bar, b0); s.pos = [s.pos[0] + e[0], s.pos[1] + e[1], 0];
      for (const w of locks) { const a = w[0], l = ln(sub(a.anc, add(s.bar, w[1]))); if (l > (a.L1 + a.L2) * .9995 || l < abs(a.L1 - a.L2) + .021) s.release(a); }
      for (let i = 0; i < 3; i++) { const l_ = s.legs[i], g = s.rig.legs[i]; if (l_.st === 'plant' && ln(sub(s.ankle(i, l_.toe, l_.yaw), add(s.pel, rz(c, q, g.hip)))) > (g.L[0] + g.L[1]) * .9995) s.lift(i, .13); }
    }
    ankle(i, toe, yaw) { return add(toe, rz(cos(yaw), sin(yaw), this.rig.legs[i].ankle_from_toe)); }
    lift(i, dur) { const l = this.legs[i]; l.st = 'swing'; l.t = 0; l.dur = dur; l.frm = l.toe; l.fyaw = l.yaw; l.to = null; l.k++; }
    legs_step(mode, F, X) {
      const s = this, T = s.T, dt = s.dt, c = cos(s.head_ang), q = sin(s.head_ang), lead = LEAD[mode];
      for (let i = 0; i < 3; i++) {
        const l = s.legs[i], g = s.rig.legs[i]; l.snap = 0; const home = add([s.pel[0], s.pel[1], .06], rz(c, q, [g.toe[0], g.toe[1], 0]));
        const ax = -s.vel[0] * .10 - l.sw[0], ay = -s.vel[1] * .10 - l.sw[1]; l.sw = [l.sw[0] + ax * dt * 4, l.sw[1] + ay * dt * 4];
        if (l.st === 'plant') {
          if (mode === 'walk') {
            const W = T.walk; for (let j = 0; j < W.plant.length; j++) if (W.leg[j] === i && s.crossed(pmod(W.plant[j] - W.swing[j], W.loop))) s.lift(i, W.swing[j]);
          } else if (mode === 'run') { const R = T.run; if (s.crossed(pmod(R.leg_plant[i] + R.leg_stance, R.loop))) s.lift(i, R.loop - R.leg_stance); }
          if (l.st === 'plant') {
            const e = sub(l.toe, home), busy = s.legs.some(o => o.st === 'swing'), far = hyp(e[0], e[1]);
            if ((mode === 'stand' && far > FAR.stand && (!busy || far > 1.6)) || far > 1.75) s.lift(i, mode === 'stand' ? .26 : .16);
          }
        }
        if (l.st === 'swing') {
          l.t += dt; const x = min(1, l.t / l.dur), rem = max(0, l.dur - l.t), tg = mad(home, F, mode !== 'walk' ? lead + (mode === 'run' ? T.run.speed : 0) * rem : lead + .52 * min(1, rem / .2) * .6);
          if (x < .8 || l.to === null) l.to = tg;
          const y = l.dur > .3 ? smooth(x) : x, side = (i === 0 ? -1 : i === 1 ? 1 : .3) * (mode === 'walk' ? .30 : .2), up = UP[mode];
          l.toe = add(mad(lerp(l.frm, l.to, y), X, side * sin(pi * x)), [0, 0, up * sin(pi * x)]); l.yaw = l.fyaw + wrap(s.head_ang - l.fyaw) * y; l.snap = 1;
          if (x >= 1) { l.st = 'plant'; l.toe = [l.to[0], l.to[1], .06]; l.planted = s.t; s.event('step', l.toe, { leg: i }); }
        }
      }
    }
    head_step(mode, F, X) {
      const s = this, h = s.hd, dt = s.dt; h.t += dt;
      if (h.t > .9 + 1.3 * H(s.seed, 71, h.k)) { h.t = 0; h.k++; h.from = h.tw; const am = HEAD[mode] * (s.state(s.t).face ? .3 : 1); h.to = [(H(s.seed, 72, h.k) * 2 - 1) * 16 * am, (H(s.seed, 73, h.k) * 2 - 1) * 18 * am]; }
      if (h.k) { const x = min(1, h.t / .12); h.tw = [h.from[0] + (h.to[0] - h.from[0]) * x, h.from[1] + (h.to[1] - h.from[1]) * x]; }
      const hf = s.mix('hf'), ws = s.wt('stand'); let hz = s.mix('hz');
      if (ws > 0 && mode === 'stand') hz += ws * (.10 * sin(s.t * .9) - .55 * (1 - smooth((s.t - s.mt - .4) / 1.3)));
      const e = 1 - exp(-dt / .10), hr = .95, q = mad(s.bar, F, h.off[1]); let dg = 0;
      for (const w of s.near) {
        const r = w[2], e_ = [w[0] - q[0], w[1] - q[1], 0], la = dot(e_, X), fw = dot(e_, F);
        if (abs(fw) < 1.2 + r && abs(la) < hr + r) { const u = (hr + r - abs(la)) * min(1, 2.2 - 1.8 * abs(fw) / (1.2 + r)); dg -= la > s.dodge ? u : -u; }
      }
      s.dodge += clamp((clamp(dg, -1, 1) - s.dodge) * (1 - exp(-dt / .12)), -4 * dt, 4 * dt); h.off = [s.dodge, h.off[1] + (hf - h.off[1]) * e, h.off[2] + (hz - h.off[2]) * e]; let c = add(mad(mad(s.bar, F, h.off[1]), X, s.dodge), [0, 0, h.off[2]]);
      if (c[2] < 1.55) c = [c[0], c[1], 1.55];
      const t = s.plr, tgt = t ? [t[0], t[1], 1.6] : add(mad(s.pos, F, 12), [0, 0, 1.6]), d = sub(tgt, c), hy = hyp(d[0], d[1]), ly = hy > .6 ? wrap(atan2(d[0], -d[1]) - s.head_ang) : 0, lp = atan2(-d[2], hy);
      const lim = s.mix('yaw_lim') * RAD, yaw = clamp(ly, -lim, lim), base = s.mix('hp') * RAD, pitch = base + clamp(lp - base, -15 * RAD, 15 * RAD);
      const w = 1 - exp(-dt / .10), A = h.a, ta = [yaw + h.tw[0] * RAD, pitch, s.br * .35 + h.tw[1] * RAD]; h.a = lerp(A, ta, w); h.c = c; const R = h.R = rot(s.head_ang + h.a[0], h.a[1], h.a[2]); h.tgt = tgt;
      const u = un(sub(tgt, c)), l0 = R[0][0] * u[0] + R[1][0] * u[1] + R[2][0] * u[2], l1 = R[0][1] * u[0] + R[1][1] * u[1] + R[2][1] * u[2], l2 = R[0][2] * u[0] + R[1][2] * u[1] + R[2][2] * u[2];
      h.eye = [clamp(atan2(l0, -l1) / RAD, -28, 28), clamp(atan2(-l2, hyp(l0, l1)) / RAD, -24, 24)];
    }
    drip_step(mode) {
      const s = this, rate = mode === 'stand' ? 1.6 : 9, keep = []; s.drip_t += s.dt;
      if (s.drip_t > rate * (.6 + .8 * H(s.seed, 81, s.n))) { s.drip_t = 0; const c = add(s.hd.c, app(s.hd.R, [(H(s.seed, 82, s.n) - .5) * .7, -.55, -.85])); s.drips.push([c[0], c[1], c[2], 0]); }
      for (const d of s.drips) { d[3] += 9.8 * s.dt; d[2] -= d[3] * s.dt; if (d[2] < .03) s.event('drip', [d[0], d[1], 0]); else keep.push(d); }
      s.drips = keep;
    }
    throwArm(a, anc, hd, nrm, tr, dur, kind) { a.st = 'throw'; a.a = 0; a.anc = anc; a.anc_h = [hd, nrm]; a.tr = tr; a.dur2 = dur; a.t0 = this.t; a.kind2 = kind; a.nk++; }
    arms_step(mode, F, X) {
      const s = this, T = s.T, TR = T.trees, dt = s.dt, t = s.t, J = T.jerk, RU = T.run, R = s.barR(), jr = s.mix('jerk'), cr = s.mix('crack'), C = T.crack, V = C.vary;
      if (mode === 'run') for (let gi = 0; gi < 2; gi++) {
        const hit = RU.arm_plant[gi], now = s.crossed(pmod(hit - RU.arm_throw, RU.loop));
        if (gi === 0 && now) {
          s.miss_c--; s.missed = s.missed === 1 ? 2 : 0;
          if (s.miss_c <= 0) { s.missed = 1; s.miss_c = RU.miss_every[0] + floor((RU.miss_every[1] - RU.miss_every[0] + 1) * H(s.seed, 55, s.cycN)); }
        }
        if (now) for (const a of s.arms) {
          if (a.g.run !== gi + 1 || a.st === 'lock' || a.st === 'throw') continue;
          const root = add(s.bar, app(R, a.g.root)), fut = mad(root, F, RU.speed * RU.arm_throw * .8), re = (a.L1 + a.L2) * (.90 + .05 * H(s.seed, a.i, s.cycN)), zz = .10, dz = fut[2] - .35 - zz, h2 = re * re - dz * dz;
          if (h2 < .2) continue;
          const p = add(mad(fut, F, sqrt(h2) * .97), mul(X, a.side * .25 * H(s.seed, a.i, s.cycN, 2)));
          s.throwArm(a, [p[0], p[1], zz], un(add(F, add(mul(X, a.side * .35), [0, 0, -.10]))), [0, 0, -1], -1, RU.arm_throw * (.9 + .25 * H(s.seed, a.i, s.cycN, 3)), s.missed === 1 && gi === 0 ? 'slapg' : 'lock');
        }
        if (s.crossed(RU.arm_release[gi])) for (const a of s.arms) if (a.g.run === gi + 1 && a.st === 'lock' && a.tr < 0) s.release(a);
      }
      for (const a of s.arms) {
        if (a.st === 'lock' && a.tr < 0) { const root = add(s.bar, app(R, a.g.root)); if (mode !== 'run' || ln(sub(a.anc, root)) > .965 * (a.L1 + a.L2)) s.release(a); }
        a.cool -= dt; a.snap = 0;
        if (a.st === 'throw') {
          a.snap = 1; const x = (t - a.t0) / a.dur2; a.a = min(1, x);
          if (x >= 1) {
            const root = add(s.bar, app(R, a.g.root)), LL = a.L1 + a.L2; let d = ln(sub(a.anc, root)) / LL;
            if (a.kind2 === 'lock' && a.tr < 0 && d > .955) {
              const m = .955 * LL, dz = root[2] - a.anc[2], h2 = m * m - dz * dz; let q = [a.anc[0] - root[0], a.anc[1] - root[1], 0];
              if (h2 > .09) { q = mul(un(q), sqrt(h2)); a.anc = [root[0] + q[0], root[1] + q[1], a.anc[2]]; d = .955; }
            }
            if (a.kind2 === 'lock' && max(.22, (abs(a.L1 - a.L2) + .06) / LL) < d && d < .984) { a.st = 'lock'; a.t0 = t; s.pull = t; s.event(a.tr >= 0 ? 'grip' : 'plant', a.anc, { arm: a.i, trunk: a.tr }); }
            else { a.st = 'slap'; a.t0 = t; a.hold = TR.slap_hold[0] + (TR.slap_hold[1] - TR.slap_hold[0]) * H(s.seed, a.i, a.nk, 7); s.event('slap', a.anc, { arm: a.i, trunk: a.tr }); a.dr = 0; }
          }
        } else if (a.st === 'slap') {
          a.anc = add(a.anc, add(mul(s.vel, a.tr < 0 ? dt * .35 : 0), [0, 0, a.tr >= 0 ? -dt * 1.1 : 0]));
          if (!a.dr && a.hold > .2 && a.kind === 'long') { a.dr = 1; s.event('drag', a.anc, { arm: a.i, trunk: a.tr }); }
          if (t - a.t0 > a.hold) s.release(a);
        } else if (a.st === 'rel') { a.snap = 1; a.a = a.a0 * (1 - smooth((t - a.t0) / .2)); if (t - a.t0 >= .2) { a.a = 0; a.st = 'free'; a.tr = -1; } }
        const K = J[a.tab], U = J.use[a.kind], nx = (a.k + 1) % K.length; a.clk += dt * a.sp * max(.05, jr); a.age += dt;
        if (a.clk >= K[nx][0] + (nx === 0 ? J.loop : 0)) {
          a.k = nx; if (nx === 0) { a.clk -= J.loop; a.loop++; }
          const k = K[nx], big = H(s.seed, a.i, a.loop, nx, 11) < U.chance, am = big ? U.amp : U.calm, sw = ang => un(add(mul(a.az, sin(ang * RAD)), [0, 0, -cos(ang * RAD)]));
          a.u0 = a.u; a.f0 = a.f; a.wb0 = a.wb; a.u1 = slerp(a.ru, sw(k[2]), am); a.f1 = slerp(a.rf, sw(k[3]), am); a.wb1 = k[4]; a.age = 0; a.dur = clamp(k[1] * U.dur * (big ? 1 : 1.7), .09, .34); a.big = big || dot(a.f0, a.f1) < .85 || dot(a.u0, a.u1) < .9;
        }
        const x1 = min(1, a.age / a.dur), x2 = clamp((a.age - U.lag) / a.dur, 0, 1); a.u = slerp(a.u0, a.u1, x1); a.f = slerp(a.f0, a.f1, x2); a.wb = a.wb0 + (a.wb1 - a.wb0) * x2;
        if (x2 < 1 && a.big) a.snap = 1;
        const h = a.hand; h.clk += dt * max(.25, cr) * h.sp; h.train += dt;
        if (h.clk >= C.loop) { h.clk -= C.loop; h.loop++; h.tr_done = false; }
        if (h.clk > V.train_t && !h.tr_done) {
          h.tr_done = true;
          if (H(s.seed, a.i, h.loop, 21) < V.train_chance) { h.train = 0; for (let j = 0; j < 4; j++) s.ev.push({ t: r3(t + j * V.train_step), kind: 'crack', p: null, mode, arm: a.i, train: 1 }); }
        }
        if (!s.fingers) { if (!h.off) { h.off = true; for (const f of h.fi) f.snap = 0; } continue; }
        if (h.off) { h.off = false; for (let j = 0; j < 5; j++) s.fsync(a, h.fi[j], j); }
        const gr = a.st === 'lock' ? 1 : a.st === 'throw' || a.st === 'rel' ? a.a : 0;
        for (let j = 0; j < 5; j++) {
          const f = h.fi[j], n = (f.k + 1) % f.tb.length, lp = f.loop + (n === 0 ? 1 : 0); f.age += dt;
          if (h.clk >= f.tb[n][0] + (lp - h.loop) * C.loop) {
            const c = f.cur; f.k = n; f.loop = lp; f.frm = c; f.to = s.ftarget(h, f, a.i, j); f.age = dt; f.dur = f.tb[n][1];
            if (abs(f.to[1] - c[1]) > 38 && !f.tb[n][5] && gr < .5) s.ev.push({ t: r3(t), kind: 'crack', p: null, mode, arm: a.i, train: 0 });
          }
          f.cur = lerp(f.frm, f.to, min(1, f.age / f.dur)); f.snap = f.age - dt < f.dur ? 1 : 0; let o = f.cur;
          if (j < 4) { const q = h.train - j * V.train_step; if (0 < q && q < V.train_hold + .05) { o = [o[0], min(115, o[1] + V.train_deg * min(1, q / .03) * min(1, (V.train_hold + .05 - q) / .05)), o[2]]; f.snap = 1; } }
          if (gr > 0) { const gp = a.anc_h && a.tr >= 0 ? (j < 4 ? [22, 48, 30] : [-20, 20, 15]) : (j < 4 ? [-14, 30, 14] : [-10, 5, 5]); o = lerp(o, gp, gr * .85); f.snap = f.snap || (gr < 1 ? 1 : 0); }
          f.out = o;
        }
      }
    }
    solve(dt) {
      const s = this, R = s.barR(), c = cos(s.head_ang), q = sin(s.head_ang), F = s.F(), X = s.X(), g = s.rig, w = {}, src = s.W || s.w; for (const k of MODES) if (src[k] > 0) w[k] = r3(src[k]);
      const out = { t: s.t, mode: s.mode, w, pos: s.pos, heading: s.head_ang, vel: s.vel, locks: s.nl };
      if (dt === 0) { s.W = { [s.mode]: 1 }; s.plr = s.where(0); s.find_near(); s.head_step(s.mode, F, X); }
      const mid = ik(s.pel, s.bar, g.spine_L[0], g.spine_L[1], mad(lerp(s.pel, s.bar, .4), F, -2))[0]; out.bar = { p: s.bar, R, yaw: s.by, pitch: s.bp, roll: s.br }; out.pelvis = { p: s.pel, yaw: s.head_ang }; out.spine = [s.pel, mid, s.bar];
      const h = s.hd, nb = add(s.bar, app(R, g.neck_root)), ne = add(h.c, app(h.R, [0, g.head_back, .1])), nk = ik(nb, ne, g.neck_L[0], g.neck_L[1], add(lerp(nb, ne, .5), add(mul(F, -.6), [0, 0, 1])));
      const hc = add(h.c, sub(nk[1], ne)); out.neck = [nb, nk[0], nk[1]]; out.head = { p: hc, R: h.R, yaw: s.head_ang + h.a[0], pitch: h.a[1], roll: h.a[2], lift: hc[2] - s.bar[2] }; out.eyes = { target: h.tgt, yaw: h.eye[0], pitch: h.eye[1] }; out.drips = s.drips.map(d => [d[0], d[1], d[2]]);
      out.legs = s.legs.map((l, i) => {
        const G = g.legs[i], hip = add(s.pel, rz(c, q, G.hip)), an = s.ankle(i, l.toe, l.yaw), k = rz(c, q, [G.knee[0], G.knee[1], 0]), w0 = sub(add(lerp(hip, an, .4), add(mul(k, 2), [0, 0, .5])), hip);
        const kn = ik(hip, an, G.L[0], G.L[1], add(hip, l.pk && dt ? swivel(l.pk, w0, un(sub(an, hip)), 7 * dt) : w0)); l.pk = sub(kn[0], hip); return { hip, knee: kn[0], ankle: kn[1], toe: add(l.toe, sub(kn[1], an)), st: l.st, snap: l.snap };
      });
      const cb = cos(s.by), sb = sin(s.by), arms = out.arms = [];
      for (const a of s.arms) {
        const G = a.g, root = add(s.bar, app(R, G.root)), v = a.rootp && dt ? mul(sub(root, a.rootp), 1 / dt) : [0, 0, 0]; a.rootp = root; let u, f;
        if (a.kind === 'long') {
          u = rz(cb, sb, a.u); f = rz(cb, sb, a.f); const p = a.pend, w1 = 9.8 / a.L1 * 1.3, w2 = 9.8 / a.L2 * 1.1;
          if (dt) {
            const n_ = max(1, pround(dt * 48)), d_ = dt / n_;
            for (let r = 0; r < n_; r++) for (let ax = 0; ax < 2; ax++) { const tv = clamp(-v[ax] * .13, -.75, .75); p[2 + ax] += (w1 * (tv - p[ax]) - 1.7 * p[2 + ax]) * d_; p[ax] += p[2 + ax] * d_; p[6 + ax] += (w2 * (p[ax] * 1.15 - p[4 + ax]) - 1.9 * p[6 + ax]) * d_; p[4 + ax] += p[6 + ax] * d_; }
          }
          u = un(add(u, [p[0], p[1], 0])); f = un(add(f, [p[4], p[5], 0]));
        } else { u = app(R, a.u); f = app(R, a.f); }
        let E = mad(root, u, a.L1), W = mad(E, f, a.L2), drag = false;
        if (a.a > 0 && a.anc) {
          const x = a.a; let tg = lerp(W, a.anc, x); if (a.st === 'throw') tg = add(tg, [0, 0, .35 * sin(pi * x) * min(1, a.L1)]);
          let po = lerp(E, add(lerp(root, a.anc, .5), add(mul(X, a.side * .9), [0, 0, .8])), x);
          if (a.pe) {
            const n = un(sub(tg, root)); let q1 = sub(po, root);
            if (a.st === 'lock' || a.st === 'slap') po = add(root, swivel(a.pe, q1, n, 8 * dt));
            else { q1 = un(mad(q1, n, -dot(q1, n)), a.pe); const q0 = un(mad(a.pe, n, -dot(a.pe, n)), q1); po = add(root, add(lerp(q1, q0, x * exp(-dt / .07)), mul(q1, 1e-3))); }
          }
          const r = ik(root, tg, a.L1, a.L2, po); E = r[0]; W = r[1];
        }
        const lo = .09;
        if (W[2] < lo || E[2] < .08) {
          drag = W[2] < lo; let po = add(E, [0, 0, 2.5 * max(0, .6 - E[2]) + 3 * max(0, lo - W[2])]); const tg = [W[0], W[1], max(W[2], lo)]; if (a.pe && drag && a.st === 'free') po = add(root, swivel(a.pe, sub(po, root), un(sub(tg, root)), 12 * dt));
          const r = ik(root, tg, a.L1, a.L2, po); E = r[0]; W = r[1];
        }
        a.pe = sub(E, root); f = un(sub(W, E)); const lim = G.hs, side0 = rz(cb, sb, [-a.side * .8, -.5, 0]); let n = mad([0, 0, -1], side0, .9); n = un(mad(n, f, -dot(n, f)), side0); const b = a.wb * RAD; let hd = add(mul(f, cos(b)), mul(n, sin(b))); const fl = smooth(1 - (W[2] - .05) / lim);
        if (fl > 0) { const fh = un([f[0] + side0[0] * .4, f[1] + side0[1] * .4, -.05]); hd = un(lerp(hd, fh, fl)); }
        if (a.hdir === null) { a.hdir = hd; a.nrm = n; }
        const e = 1 - exp(-dt / (a.kind === 'long' ? .10 : .05)); a.hdir = un(lerp(a.hdir, hd, e)); a.nrm = un(lerp(a.nrm, n, e)); let hh = a.hdir, nn = a.nrm;
        if (a.a > 0 && a.anc_h) { hh = un(lerp(hh, a.anc_h[0], a.a)); nn = un(lerp(nn, a.anc_h[1], a.a)); a.hdir = hh; a.nrm = nn; }
        nn = un(mad(nn, hh, -dot(nn, hh)), side0); const fi = a.hand.fi;
        arms.push({ kind: a.kind, root, elbow: E, wrist: W, hd: hh, nrm: nn, side: cross(nn, hh), hs: G.hs, st: a.st, trunk: a.st === 'lock' || a.st === 'throw' || a.st === 'slap' ? a.tr : -1, snap: a.snap, drag, fingers: [fi[0].out, fi[1].out, fi[2].out, fi[3].out, fi[4].out], fsnap: [fi[0].snap, fi[1].snap, fi[2].snap, fi[3].snap, fi[4].snap], anchor: a.st === 'lock' ? a.anc : null });
      }
      return out;
    }
    pose(t) {
      const s = this, i = max(0, pround(t * s.fps)); while (s.first + s.P.length <= i) s.step(); return s.P[max(0, i - s.first)];
    }
  }
  function fingerPoints(a, rig) {
    const r = (rig || TAB.rig).finger, hs = a.hs, d = a.hd, sd = a.side, nr = a.nrm, w = a.wrist, res = [];
    for (let j = 0; j < 5; j++) {
      const A = a.fingers[j], L = hs * r.len[j]; let b, q, an, c = 0;
      if (j < 4) { b = mad(mad(w, d, hs * r.palm), sd, hs * r.base[j]); q = un(mad(d, sd, r.spread[j])); an = A; }
      else { b = mad(mad(w, d, hs * .15), sd, -.22 * hs); const k = (50 - A[0]) * RAD; q = un(add(mul(d, cos(k)), mul(sd, -sin(k)))); an = [0, A[1], A[2]]; }
      const P = [b]; for (let i = 0; i < 3; i++) { c += an[i] * RAD; P.push(mad(P[i], un(add(mul(q, cos(c)), mul(nr, sin(c)))), L * r.seg[i])); }
      res.push(P);
    }
    return res;
  }
  const palmPoint = a => mad(a.wrist, a.hd, a.hs * .42);
  class Eyes {
    constructor(seed, fps, tables) { const s = this, C = s.C = (tables || TAB).eyes; s.seed = seed === undefined ? 1 : seed; s.fps = fps || 24; s.n = 0; s.ev = 0; s.next = 3; s.has = false; s.e = [0, 1].map(() => ({ a: [0, 0], frm: [0, 0], to: [0, 0], t0: -9, d: 1, want: 'search', pu: C.pupil.search, ev: 0, has: false, nh: false, plan: null })); }
    aim(p, i, pt) { const P = this.C.place, R = p.head.R, q = sub(pt, add(p.head.p, app(R, [(i === 0 ? -1 : 1) * P[0], P[1], P[2]]))), l = [0, 1, 2].map(k => R[0][k] * q[0] + R[1][k] * q[1] + R[2][k] * q[2]); return [atan2(l[0], -l[1]) / RAD, atan2(-l[2], hyp(l[0], l[1])) / RAD]; }
    frame(p, head, has, calm) {
      const s = this, C = s.C, n = s.n++, L = C.limit, al = [0, 1].map(i => head ? s.aim(p, i, head) : [999, 999]), hv = !!(has && al.every(a => abs(a[0]) <= L[0] && abs(a[1]) <= L[1])), dist = (a, b) => hyp(a[0] - b[0], a[1] - b[1]);
      const off = max(...s.e.map((o, i) => o.want === 'player' ? dist(o.to, al[i]) : 0)), ready = s.e.every(o => n >= o.t0 + o.d + C.hold_min);
      if (hv !== s.has) { s.has = hv; s.next = min(s.next, n + 1); }
      if (ready && (n >= s.next || (hv && off > C.follow_deg))) {
        s.ev++; const S = s.seed, E = s.ev, first = H(S, 601, E) < .5 ? 1 : 0, lag = 1 + floor(3 * H(S, 602, E)), stray = hv && H(S, 603, E) < C.stray, st = H(S, 604, E) < .5 ? 1 : 0, spot = hv ? C.spots[floor(C.spots.length * H(S, 605, E))] : null;
        s.e.forEach((o, i) => {
          let w; if (hv && !(stray && i === st)) { const R = p.head.R; w = s.aim(p, i, add(head, [R[0][0] * spot[0], R[1][0] * spot[0], spot[1]])); o.want = 'player'; } else { w = [(H(S, 606, E, i) * 2 - 1) * C.search[0], (H(S, 607, E, i) * 2 - 1) * C.search[1]]; o.want = 'search'; }
          w = [clamp(w[0], -L[0], L[0]), clamp(w[1], -L[1], L[1])]; let m = dist(w, o.a); if (m < C.least_deg) { w = [clamp(w[0] + (w[0] <= 0 ? C.least_deg : -C.least_deg), -L[0], L[0]), w[1]]; m = dist(w, o.a); }
          o.plan = [m < C.frames[0] ? 1 : m < C.frames[1] ? 2 : 3, w];
        });
        const a = s.e[first], b = s.e[1 - first]; a.t0 = n; a.d = a.plan[0]; b.d = b.plan[0]; b.t0 = n + max(0, a.d + lag - b.d);
        for (const o of s.e) { o.to = o.plan[1]; o.ev = E; o.nh = hv; }
        s.next = n + max(C.hold_min, pround(C.holds_s[floor(C.holds_s.length * H(S, 608, E))] * (calm && hv ? C.calm : 1) * s.fps));
      }
      p.eyes.each = s.e.map((o, i) => {
        let mv = 0; if (o.t0 <= n && n < o.t0 + o.d) { if (n === o.t0) o.frm = o.a; const x = (n - o.t0 + 1) / o.d; o.a = [o.frm[0] + (o.to[0] - o.frm[0]) * x, o.frm[1] + (o.to[1] - o.frm[1]) * x]; mv = 1; if (x >= 1) o.has = o.nh; }
        const P = C.pupil, tg = o.has ? P.has : P.search; o.pu += clamp(tg - o.pu, -(P.search - P.has) / P.shrink_frames, (P.search - P.has) / (P.widen_s * s.fps));
        const ft = head ? s.aim(p, i, add(head, [0, 0, -1.5]))[1] : 0, on = head && o.has && !mv && abs(o.a[0] - al[i][0]) < C.glow_deg && al[i][1] - C.glow_deg < o.a[1] && o.a[1] < ft + C.glow_deg;
        return { yaw: o.a[0], pitch: o.a[1], pupil: pround(o.pu * 1e4) / 1e4, glow: on ? 1 : 0, ev: o.ev, move: mv, lid: 0 };
      });
      p.eyes.has = hv; return p.eyes.each;
    }
  }
  const API = { Mover, Eyes, fingerPoints, palmPoint, H, TAB, vec: { add, sub, mul, mad, dot, cross, ln, un, lerp, slerp, clamp, smooth, wrap, rot, app, rz, ik, swivel, keys } };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  if (typeof window !== 'undefined') { window.FOREST = window.FOREST || {}; window.FOREST.bigheadMove = API; }
})();
