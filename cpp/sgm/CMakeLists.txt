
cmake_minimum_required( VERSION 3.8 )
set( CMAKE_CXX_STANDARD 17 )
project( WebSGM )

# Needed for opencv2/opencv.hpp
include_directories( /third-party/opencv/include )
# Needed by opencv.hpp for opencv2/opencv_modules.hpp
include_directories( /third-party/opencv/build_wasm )

# Needed by opencv_modules.hpp for every module
file( GLOB opencv_include_modules "/third-party/opencv/modules/*/include" )
include_directories( ${opencv_include_modules} )

# 此处将所有.cpp文件加入，此处省略下，可以把参与编译的cpp文件全部放在一个文件夹下面 
add_executable( WebSGM *.cpp)

# Link to opencv.js precompiled
librariesfile( GLOB opencv_js "/third-party/opencv/build_wasm/lib/*.a" )
target_link_libraries( WebSGM ${opencv_js} )

set_target_properties(WebSGM PROPERTIES LINK_FLAGS "-s EXIT_RUNTIME=1 -O3 -sNO_DISABLE_EXCEPTION_CATCHING -sALLOW_MEMORY_GROWTH -s EXPORTED_FUNCTIONS=\"['_SGM', '_malloc', '_free']\"")
