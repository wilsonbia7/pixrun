import numpy as np
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
# torso turns, then where each wrist is, which way the elbow points, which way the hand and the thumb's side point
STAND = dict(turn={'spine03': [(Z, 5)], 'spine01': [(Z, 3)], 'neck02': [(Z, -9)], 'head': [(Z, -13), (X, 2)], 'clavicle.L': [(Y, 4)], 'clavicle.R': [(Y, -3)],
    'upperleg01.L': [(Y, -1), (Z, 16)], 'upperleg01.R': [(Y, 2), (Z, -9), (X, -7)], 'lowerleg01.R': [(X, 9)]},
  arm={'R': dict(w=(-.45, -.27, 1.24), el=(-.55, .5, -.7), hand=(-.18, -.95, .12), up=(.12, .1, 1), curl=66),
       'L': dict(w=(.31, -.20, 1.03), el=(.95, .55, -.25), hand=(-.25, -.80, -.45), up=(.10, -.45, .9), curl=50)})
