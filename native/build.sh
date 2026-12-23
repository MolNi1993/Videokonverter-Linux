#!/usr/bin/env bash
# Builds the helper program heaacenc (HE-AAC v1/v2) with the Fraunhofer FDK AAC library into native/bin.
# The source code of the library is downloaded (SHA-256 checked) and linked statically.
#   bash native/build.sh                      needs gcc, g++ and curl
#   CC="zig cc -target x86_64-linux-gnu.2.28" CXX="zig c++ -target x86_64-linux-gnu.2.28" bash native/build.sh
#                                             release build: runs on every distribution with glibc 2.28 or newer
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION=2.0.3
SHA256=e25671cd96b10bad896aa42ab91a695a9e573395262baed4e4a2ff178d6a3a78
URL="https://github.com/mstorsjo/fdk-aac/archive/refs/tags/v$VERSION.tar.gz"
CC=${CC:-gcc}
CXX=${CXX:-g++}
DL=vendor/download
OBJ=vendor/fdk-aac
FILE="$DL/fdk-aac-$VERSION.tar.gz"

mkdir -p "$DL" native/bin
echo "$SHA256  $FILE" | sha256sum -c --status 2>/dev/null || curl -fL --retry 3 -o "$FILE" "$URL"
echo "$SHA256  $FILE" | sha256sum -c -
rm -rf "$OBJ"
mkdir -p "$OBJ/obj" "$OBJ/include/fdk-aac"
tar -xzf "$FILE" -C "$OBJ" --strip-components=1
cp "$OBJ"/libAACenc/include/aacenc_lib.h "$OBJ"/libAACdec/include/aacdecoder_lib.h "$OBJ"/libSYS/include/*.h "$OBJ/include/fdk-aac/"

INC=()
for d in "$OBJ"/lib*/include; do INC+=("-I$d"); done
export CXX OBJ
compile() { out="$OBJ/obj/$(echo "$1" | tr / _).o"; shift_src="$1"; shift; $CXX -O2 -fPIC -fno-exceptions -fno-rtti -w "$@" -c "$shift_src" -o "$out"; }
export -f compile
find "$OBJ"/lib*/src -name '*.cpp' ! -path '*/arm/*' ! -path '*/mips/*' ! -path '*/ppc/*' ! -path '*/x86/*' -print0 \
  | xargs -0 -P "$(nproc)" -I{} bash -c 'compile "$@"' _ {} "${INC[@]}"
$CC -O2 -Wall -Wno-unused-function -I"$OBJ/include" -c native/heaacenc.c -o "$OBJ/obj/heaacenc.o"
$CC -s -o native/bin/heaacenc "$OBJ"/obj/*.o -lm
cp "$OBJ/NOTICE" licenses/Fraunhofer-FDK-AAC-NOTICE.txt
native/bin/heaacenc --version
