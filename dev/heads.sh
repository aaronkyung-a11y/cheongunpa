# 머리 모두 다시 만들기(한 번에 둘씩, 사람마다 따로 띄워 메모리를 아낀다)
cd /home/claude/cgp; mkdir -p /tmp/hd; printf '%s\n' ${@:-guanyu zhangfei zhaoyun lubu zhuge diaochan xiahou ganning sun machao zhangliao dianwei offA offB offC} | xargs -P ${P:-2} -I{} sh -c 'python3 head.py {} > /tmp/hd/{}.txt 2>&1 || echo 실패 {}'
