import mediapipe as mp,cv2,sys,json,glob,os
fm=mp.solutions.face_mesh.FaceMesh(static_image_mode=True,max_num_faces=1,refine_landmarks=True,min_detection_confidence=.2); o={}
for f in sorted(glob.glob('/home/claude/cgp/assets/head/o/*.png')):
    im=cv2.imread(f); r=fm.process(cv2.cvtColor(im,cv2.COLOR_BGR2RGB)); k=os.path.basename(f)[:-4]
    if not r.multi_face_landmarks: print('없음',k); continue
    o[k]=[[round(p.x,5),round(p.y,5),round(p.z,5)] for p in r.multi_face_landmarks[0].landmark]; print(k,len(o[k]))
json.dump(o,open('/home/claude/cgp/assets/head/lmo.json','w'))
