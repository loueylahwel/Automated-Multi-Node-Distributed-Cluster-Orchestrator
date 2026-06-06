#!/bin/bash
set -e

ROLE=${HADOOP_ROLE:-namenode}

if [ "$ROLE" = "namenode" ]; then
  if [ ! -d "$HADOOP_HOME/data/namenode/current" ]; then
    hdfs namenode -format -nonInteractive
  fi
  hdfs namenode &
  yarn resourcemanager &
  mapred historyserver &
elif [ "$ROLE" = "datanode" ]; then
  hdfs datanode &
  yarn nodemanager &
fi

tail -f /dev/null
