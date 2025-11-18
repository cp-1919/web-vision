# setup sgm algorithm
cd ./sgm
make release
cd ../

# setup js module
cd ./js
npm install
npm run build
cd ../

# setup godot project
mkdir ./godot/web
cp -r ./js/node_modules/@mediapipe/tasks-vision/wasm ./godot/web
cp ./js/hand_landmarker.task ./web
