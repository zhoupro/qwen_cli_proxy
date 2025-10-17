

 sudo apt update && sudo apt upgrade -y && \
    sudo apt install -y dialog apt-utils && \
    sudo apt install -y --no-install-recommends gcc libc6-dev python3 python3-pip patch ca-certificates curl sudo && \
    mkdir -p /.libnetstub && \
    sudo curl -sL -o /.libnetstub/libnetstub.sh "https://raw.githubusercontent.com/George-Seven/Termux-Proot-Utils/refs/heads/main/libnetstub.sh" && \
    sudo echo ". /.libnetstub/libnetstub.sh" | sudo tee -a ~/.bashrc ~/.zshrc >/dev/null \
